import OpenAI from "openai";
import type { LLMProvider, LLMResponse } from "../types.js";
import { logger } from "../../utils/logger.js";

/**
 * OpenAI provider adapter supporting GPT-4o, GPT-4o-mini, and future models.
 * Handles JSON mode via the native response_format parameter.
 */
export class OpenAIProvider implements LLMProvider {
  readonly name = "openai" as const;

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
    const client = new OpenAI({ apiKey });
    const start = performance.now();

    logger.debug({ model, responseFormat: options.responseFormat }, "OpenAI completion request");

    const response = await client.chat.completions.create({
      model,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: options.temperature ?? 0.7,
      max_tokens: options.maxOutputTokens ?? 4096,
      ...(options.responseFormat === "json"
        ? { response_format: { type: "json_object" } }
        : {}),
    });

    const latencyMs = Math.round(performance.now() - start);
    const choice = response.choices[0];

    if (!choice?.message?.content) {
      throw new Error("OpenAI returned an empty response");
    }

    const inputTokens = response.usage?.prompt_tokens ?? 0;
    const outputTokens = response.usage?.completion_tokens ?? 0;

    logger.debug(
      { model, inputTokens, outputTokens, latencyMs },
      "OpenAI completion response"
    );

    return {
      content: choice.message.content,
      model,
      provider: "openai",
      inputTokens,
      outputTokens,
      totalTokens: inputTokens + outputTokens,
      latencyMs,
      costUsd: 0, // Calculated by the caller using token-tracker
    };
  }
}
