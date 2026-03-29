import Anthropic from "@anthropic-ai/sdk";
import type { LLMProvider, LLMResponse } from "../types.js";
import { logger } from "../../utils/logger.js";

/**
 * Model alias mapping from short names to full Anthropic model identifiers.
 */
const MODEL_MAP: Record<string, string> = {
  "claude-sonnet-4": "claude-sonnet-4-20250514",
  "claude-opus-4": "claude-opus-4-20250514",
  "claude-haiku": "claude-3-5-haiku-20241022",
};

/**
 * Anthropic provider adapter supporting Claude Sonnet, Opus, and Haiku.
 * JSON mode is achieved by appending an instruction to the system prompt
 * since the Anthropic API does not have a native response_format parameter.
 */
export class AnthropicProvider implements LLMProvider {
  readonly name = "anthropic" as const;

  async complete(
    apiKey: string,
    systemPrompt: string,
    userPrompt: string,
    model: string,
    options: {
      responseFormat?: "json" | "text";
      temperature?: number;
      maxOutputTokens?: number;
    }
  ): Promise<LLMResponse> {
    const client = new Anthropic({ apiKey });
    const resolvedModel = MODEL_MAP[model] ?? model;
    const start = performance.now();

    const finalSystemPrompt =
      options.responseFormat === "json"
        ? systemPrompt +
          "\nRespond ONLY with valid JSON. Do not include any text, markdown formatting, or code fences outside the JSON object."
        : systemPrompt;

    logger.debug(
      { model: resolvedModel, responseFormat: options.responseFormat },
      "Anthropic completion request"
    );

    const response = await client.messages.create({
      model: resolvedModel,
      max_tokens: options.maxOutputTokens ?? 4096,
      temperature: options.temperature ?? 0.7,
      system: finalSystemPrompt,
      messages: [{ role: "user", content: userPrompt }],
    });

    const latencyMs = Math.round(performance.now() - start);

    const textBlock = response.content.find((block) => block.type === "text");
    if (!textBlock || textBlock.type !== "text") {
      throw new Error("Anthropic returned no text content");
    }

    const inputTokens = response.usage.input_tokens;
    const outputTokens = response.usage.output_tokens;

    logger.debug(
      { model: resolvedModel, inputTokens, outputTokens, latencyMs },
      "Anthropic completion response"
    );

    return {
      content: textBlock.text,
      model: resolvedModel,
      provider: "anthropic",
      inputTokens,
      outputTokens,
      totalTokens: inputTokens + outputTokens,
      latencyMs,
      costUsd: 0,
    };
  }
}
