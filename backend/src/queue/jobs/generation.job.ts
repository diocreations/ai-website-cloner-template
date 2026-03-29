import type { Job } from "bullmq";
import prisma from "../../db/client.js";
import { logger } from "../../utils/logger.js";
import { AGENT_NAMES, MODEL_MAPPINGS } from "../../config/constants.js";
import {
  emitGenerationProgress,
  emitGenerationCompleted,
  emitGenerationFailed,
} from "../events.js";

export interface GenerationJobData {
  generationId: string;
  userId: string;
  prompt: string;
}

export interface GenerationJobResult {
  generationId: string;
  status: "COMPLETED" | "FAILED";
  duration: number;
  totalTokens: number;
}

export async function handleGenerationJob(
  job: Job<GenerationJobData>
): Promise<GenerationJobResult> {
  const { generationId, userId, prompt } = job.data;
  const startTime = Date.now();

  const jobLogger = logger.child({ generationId, userId, jobId: job.id });

  jobLogger.info("Starting generation job");

  try {
    await prisma.generation.update({
      where: { id: generationId },
      data: {
        status: "RUNNING",
        startedAt: new Date(),
      },
    });

    let totalTokens = 0;
    let lastStepOutput: unknown = null;

    for (let i = 0; i < AGENT_NAMES.length; i++) {
      const agentName = AGENT_NAMES[i];
      const stepProgress = Math.round(((i + 1) / AGENT_NAMES.length) * 100);
      const mapping = MODEL_MAPPINGS[agentName];

      const cancelled = await prisma.generation.findUnique({
        where: { id: generationId },
        select: { status: true },
      });

      if (cancelled?.status === "CANCELLED") {
        jobLogger.info("Generation was cancelled, stopping pipeline");
        return {
          generationId,
          status: "FAILED",
          duration: Date.now() - startTime,
          totalTokens,
        };
      }

      emitGenerationProgress(generationId, {
        progress: Math.max(stepProgress - 10, i === 0 ? 5 : stepProgress - 5),
        currentStep: agentName,
        message: `Running ${agentName} agent...`,
      });

      const step = await prisma.generationStep.findFirst({
        where: { generationId, agent: agentName },
      });

      if (!step) {
        jobLogger.error({ agent: agentName }, "Generation step not found in DB");
        continue;
      }

      const stepStartTime = Date.now();

      try {
        await prisma.generationStep.update({
          where: { id: step.id },
          data: {
            status: "RUNNING",
            startedAt: new Date(),
            provider: mapping.provider,
            model: mapping.model,
            input: lastStepOutput
              ? { previousOutput: lastStepOutput, prompt }
              : { prompt },
          },
        });

        const stepResult = await executeAgentStep(
          agentName,
          prompt,
          lastStepOutput,
          mapping
        );

        const stepDuration = Date.now() - stepStartTime;
        totalTokens += stepResult.tokensUsed;
        lastStepOutput = stepResult.output;

        await prisma.generationStep.update({
          where: { id: step.id },
          data: {
            status: "COMPLETED",
            output: stepResult.output as object,
            tokensUsed: stepResult.tokensUsed,
            costEstimate: stepResult.costEstimate,
            duration: stepDuration,
            completedAt: new Date(),
          },
        });

        await prisma.generation.update({
          where: { id: generationId },
          data: {
            progress: stepProgress,
            currentStep: agentName,
            totalTokens,
          },
        });

        emitGenerationProgress(generationId, {
          progress: stepProgress,
          currentStep: agentName,
          message: `${agentName} agent completed`,
        });

        jobLogger.info(
          {
            agent: agentName,
            duration: stepDuration,
            tokens: stepResult.tokensUsed,
          },
          "Agent step completed"
        );
      } catch (stepError) {
        const stepDuration = Date.now() - stepStartTime;
        const errorMessage =
          stepError instanceof Error ? stepError.message : "Unknown step error";

        await prisma.generationStep.update({
          where: { id: step.id },
          data: {
            status: "FAILED",
            errorMessage,
            duration: stepDuration,
            retryCount: { increment: 1 },
          },
        });

        jobLogger.error(
          { agent: agentName, err: stepError },
          "Agent step failed"
        );

        throw new Error(`Agent ${agentName} failed: ${errorMessage}`);
      }
    }

    const duration = Date.now() - startTime;

    await prisma.generation.update({
      where: { id: generationId },
      data: {
        status: "COMPLETED",
        progress: 100,
        currentStep: "done",
        totalTokens,
        duration,
        output: lastStepOutput as object,
        completedAt: new Date(),
      },
    });

    emitGenerationCompleted(generationId, { duration });

    jobLogger.info({ duration, totalTokens }, "Generation completed successfully");

    return {
      generationId,
      status: "COMPLETED",
      duration,
      totalTokens,
    };
  } catch (error) {
    const duration = Date.now() - startTime;
    const errorMessage =
      error instanceof Error ? error.message : "Unknown generation error";

    await prisma.generation.update({
      where: { id: generationId },
      data: {
        status: "FAILED",
        errorMessage,
        duration,
        completedAt: new Date(),
      },
    });

    emitGenerationFailed(generationId, { error: errorMessage });

    jobLogger.error({ err: error, duration }, "Generation job failed");

    return {
      generationId,
      status: "FAILED",
      duration,
      totalTokens: 0,
    };
  }
}

interface AgentStepResult {
  output: Record<string, unknown>;
  tokensUsed: number;
  costEstimate: number;
}

async function executeAgentStep(
  agentName: string,
  prompt: string,
  previousOutput: unknown,
  mapping: { provider: string; model: string }
): Promise<AgentStepResult> {
  const systemPrompts: Record<string, string> = {
    planner:
      "You are a website planning agent. Analyze the user prompt and produce a structured site plan with pages, sections, and content requirements.",
    layout:
      "You are a layout architect agent. Given a site plan, produce a detailed layout specification with component hierarchy, grid structure, and responsive breakpoints.",
    copywriting:
      "You are a copywriting agent. Given a site plan and layout, generate compelling copy for all sections including headings, body text, and calls to action.",
    styling:
      "You are a styling agent. Given layout and copy, produce a complete design token set with colors, typography, spacing, and component styles using Tailwind CSS.",
    imagery:
      "You are an imagery agent. Given the site plan and styling, generate image descriptions and placeholder specifications for all visual assets.",
    assembler:
      "You are an assembler agent. Given all previous outputs, produce the final assembled website as a structured JSON with complete pages, sections, and props.",
    reviewer:
      "You are a quality reviewer agent. Review the assembled website for completeness, consistency, accessibility, and visual quality. Output a final approved version.",
  };

  const systemPrompt = systemPrompts[agentName] ?? "You are a helpful assistant.";

  const userContent = previousOutput
    ? `User prompt: ${prompt}\n\nPrevious step output: ${JSON.stringify(previousOutput)}`
    : `User prompt: ${prompt}`;

  const result = await callLLMProvider(mapping.provider, mapping.model, [
    { role: "system", content: systemPrompt },
    { role: "user", content: userContent },
  ]);

  return result;
}

interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

async function callLLMProvider(
  provider: string,
  model: string,
  messages: ChatMessage[]
): Promise<AgentStepResult> {
  switch (provider) {
    case "openai":
      return callOpenAI(model, messages);
    case "anthropic":
      return callAnthropic(model, messages);
    case "google":
      return callGoogle(model, messages);
    default:
      throw new Error(`Unsupported LLM provider: ${provider}`);
  }
}

async function callOpenAI(
  model: string,
  messages: ChatMessage[]
): Promise<AgentStepResult> {
  const { default: OpenAI } = await import("openai");

  const apiKey = await getProviderApiKey("openai");
  const client = new OpenAI({ apiKey });

  const response = await client.chat.completions.create({
    model,
    messages,
    response_format: { type: "json_object" },
    max_tokens: 4096,
  });

  const content = response.choices[0]?.message?.content ?? "{}";
  const tokensUsed =
    (response.usage?.prompt_tokens ?? 0) +
    (response.usage?.completion_tokens ?? 0);

  let output: Record<string, unknown>;
  try {
    output = JSON.parse(content) as Record<string, unknown>;
  } catch {
    output = { raw: content };
  }

  return {
    output,
    tokensUsed,
    costEstimate: estimateCost(model, tokensUsed),
  };
}

async function callAnthropic(
  model: string,
  messages: ChatMessage[]
): Promise<AgentStepResult> {
  const { default: Anthropic } = await import("@anthropic-ai/sdk");

  const apiKey = await getProviderApiKey("anthropic");
  const client = new Anthropic({ apiKey });

  const systemMessage = messages.find((m) => m.role === "system");
  const userMessages = messages.filter((m) => m.role !== "system");

  const response = await client.messages.create({
    model,
    max_tokens: 4096,
    system: systemMessage?.content ?? "",
    messages: userMessages.map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    })),
  });

  const textBlock = response.content.find((b) => b.type === "text");
  const content = textBlock && "text" in textBlock ? textBlock.text : "{}";
  const tokensUsed = response.usage.input_tokens + response.usage.output_tokens;

  let output: Record<string, unknown>;
  try {
    output = JSON.parse(content) as Record<string, unknown>;
  } catch {
    output = { raw: content };
  }

  return {
    output,
    tokensUsed,
    costEstimate: estimateCost(model, tokensUsed),
  };
}

async function callGoogle(
  model: string,
  messages: ChatMessage[]
): Promise<AgentStepResult> {
  const { GoogleGenerativeAI } = await import("@google/generative-ai");

  const apiKey = await getProviderApiKey("google");
  const genAI = new GoogleGenerativeAI(apiKey);
  const genModel = genAI.getGenerativeModel({
    model,
    generationConfig: {
      responseMimeType: "application/json",
      maxOutputTokens: 4096,
    },
  });

  const systemMessage = messages.find((m) => m.role === "system");
  const userMessages = messages.filter((m) => m.role !== "system");

  const chat = genModel.startChat({
    history: [],
    ...(systemMessage
      ? { systemInstruction: { role: "user", parts: [{ text: systemMessage.content }] } }
      : {}),
  });

  const lastUserMessage =
    userMessages[userMessages.length - 1]?.content ?? "";

  const result = await chat.sendMessage(lastUserMessage);
  const content = result.response.text();
  const usage = result.response.usageMetadata;
  const tokensUsed =
    (usage?.promptTokenCount ?? 0) + (usage?.candidatesTokenCount ?? 0);

  let output: Record<string, unknown>;
  try {
    output = JSON.parse(content) as Record<string, unknown>;
  } catch {
    output = { raw: content };
  }

  return {
    output,
    tokensUsed,
    costEstimate: estimateCost(model, tokensUsed),
  };
}

async function getProviderApiKey(provider: string): Promise<string> {
  const { decrypt } = await import("../../vault/encryption.js");
  const { env } = await import("../../config/env.js");

  const keyRecord = await prisma.apiKeyVault.findFirst({
    where: {
      provider,
      status: "ACTIVE",
    },
    orderBy: [{ healthScore: "desc" }, { errorsToday: "asc" }],
  });

  if (!keyRecord) {
    throw new Error(`No active API key found for provider: ${provider}`);
  }

  const decryptedKey = decrypt(
    keyRecord.encryptedKey,
    keyRecord.iv,
    keyRecord.authTag,
    env.ENCRYPTION_KEY
  );

  await prisma.apiKeyVault.update({
    where: { id: keyRecord.id },
    data: {
      lastUsed: new Date(),
      requestsToday: { increment: 1 },
    },
  });

  return decryptedKey;
}

function estimateCost(model: string, tokens: number): number {
  const rates: Record<string, number> = {
    "gpt-4o": 0.005 / 1000,
    "gpt-4o-mini": 0.00015 / 1000,
    "claude-sonnet-4-20250514": 0.003 / 1000,
    "gemini-2.0-flash": 0.0001 / 1000,
  };

  const rate = rates[model] ?? 0.001 / 1000;
  return Math.round(tokens * rate * 1_000_000) / 1_000_000;
}
