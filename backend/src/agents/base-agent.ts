import { z, type ZodType } from "zod";
import type { TaskType, LLMRequest } from "../llm/types.js";
import type { FallbackExecutor } from "../llm/fallback.js";
import type { AgentContext, AgentResult } from "./types.js";
import { logger } from "../utils/logger.js";

const MAX_PARSE_RETRIES = 3;

/**
 * Abstract base class for all AI agents in the generation pipeline.
 *
 * Each agent is responsible for:
 * 1. Building a system + user prompt from the pipeline context
 * 2. Calling the LLM via the FallbackExecutor
 * 3. Parsing and validating the response against a Zod schema
 * 4. Retrying on parse failures with corrective feedback
 */
export abstract class BaseAgent<TInput, TOutput> {
  abstract readonly name: string;
  abstract readonly taskType: TaskType;

  /**
   * Zod schema to validate and type the LLM output.
   */
  abstract readonly outputSchema: ZodType<TOutput>;

  /**
   * Build the system and user prompts given the pipeline input.
   */
  abstract buildPrompt(input: TInput, context: AgentContext): {
    systemPrompt: string;
    userPrompt: string;
  };

  /**
   * Execute the agent: call LLM, validate output, retry on parse failure.
   */
  async execute(
    input: TInput,
    context: AgentContext,
    executor: FallbackExecutor
  ): Promise<AgentResult<TOutput>> {
    const start = performance.now();
    const { systemPrompt, userPrompt } = this.buildPrompt(input, context);

    let lastError: Error | null = null;
    let lastRawContent = "";

    for (let attempt = 1; attempt <= MAX_PARSE_RETRIES; attempt++) {
      const effectiveUserPrompt =
        attempt === 1
          ? userPrompt
          : `${userPrompt}\n\nYour previous response was invalid JSON or did not match the expected schema. Error: ${lastError?.message}. The raw response was:\n${lastRawContent.slice(0, 500)}\n\nPlease fix the output and return ONLY valid JSON matching the schema.`;

      const request: LLMRequest = {
        taskType: this.taskType,
        systemPrompt,
        userPrompt: effectiveUserPrompt,
        responseFormat: "json",
        temperature: 0.7,
      };

      logger.info(
        { agent: this.name, taskType: this.taskType, attempt },
        "Agent executing LLM request"
      );

      const llmResponse = await executor.execute(request);
      lastRawContent = llmResponse.content;

      try {
        const cleaned = this.extractJson(llmResponse.content);
        const parsed = JSON.parse(cleaned) as unknown;
        const validated = this.outputSchema.parse(parsed);

        const durationMs = Math.round(performance.now() - start);

        logger.info(
          {
            agent: this.name,
            durationMs,
            tokens: llmResponse.totalTokens,
            costUsd: llmResponse.costUsd.toFixed(6),
          },
          "Agent completed successfully"
        );

        return {
          agentName: this.name,
          taskType: this.taskType,
          data: validated,
          llmResponse,
          durationMs,
          costUsd: llmResponse.costUsd,
        };
      } catch (err) {
        lastError = err instanceof Error ? err : new Error(String(err));
        logger.warn(
          {
            agent: this.name,
            attempt,
            error: lastError.message,
          },
          "Agent output validation failed, retrying"
        );
      }
    }

    throw new Error(
      `Agent "${this.name}" failed after ${MAX_PARSE_RETRIES} parse attempts: ${lastError?.message}`
    );
  }

  /**
   * Extract JSON from LLM output that may contain markdown code fences
   * or other surrounding text.
   */
  private extractJson(raw: string): string {
    const trimmed = raw.trim();

    // Try to extract from markdown code fences
    const fenceMatch = trimmed.match(/```(?:json)?\s*\n?([\s\S]*?)\n?```/);
    if (fenceMatch?.[1]) {
      return fenceMatch[1].trim();
    }

    // Try to find a top-level JSON object or array
    const firstBrace = trimmed.indexOf("{");
    const firstBracket = trimmed.indexOf("[");

    if (firstBrace === -1 && firstBracket === -1) {
      return trimmed;
    }

    const startChar =
      firstBracket === -1
        ? "{"
        : firstBrace === -1
          ? "["
          : firstBrace < firstBracket
            ? "{"
            : "[";

    const endChar = startChar === "{" ? "}" : "]";
    const startIdx =
      startChar === "{" ? firstBrace : firstBracket;

    // Find the matching closing delimiter
    let depth = 0;
    for (let i = startIdx; i < trimmed.length; i++) {
      if (trimmed[i] === startChar) depth++;
      if (trimmed[i] === endChar) depth--;
      if (depth === 0) {
        return trimmed.slice(startIdx, i + 1);
      }
    }

    return trimmed;
  }
}
