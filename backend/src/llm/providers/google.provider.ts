import { GoogleGenerativeAI } from "@google/generative-ai";
import type { LLMProvider, LLMResponse } from "../types.js";
import { logger } from "../../utils/logger.js";

/**
 * Model alias mapping from short names to full Google model identifiers.
 */
const MODEL_MAP: Record<string, string> = {
  "gemini-flash": "gemini-2.0-flash",
  "gemini-pro": "gemini-2.0-pro",
};

/**
 * Google Generative AI provider adapter supporting Gemini Flash and Pro.
 * JSON mode is achieved via the native responseMimeType parameter.
 */
export class GoogleProvider implements LLMProvider {
  readonly name = "google" as const;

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
    const genAI = new GoogleGenerativeAI(apiKey);
    const resolvedModel = MODEL_MAP[model] ?? model;
    const start = performance.now();

    logger.debug(
      { model: resolvedModel, responseFormat: options.responseFormat },
      "Google completion request"
    );

    const generativeModel = genAI.getGenerativeModel({
      model: resolvedModel,
      systemInstruction: systemPrompt,
      generationConfig: {
        temperature: options.temperature ?? 0.7,
        maxOutputTokens: options.maxOutputTokens ?? 4096,
        ...(options.responseFormat === "json"
          ? { responseMimeType: "application/json" }
          : {}),
      },
    });

    const result = await generativeModel.generateContent(userPrompt);
    const latencyMs = Math.round(performance.now() - start);

    const response = result.response;
    const content = response.text();

    if (!content) {
      throw new Error("Google returned an empty response");
    }

    const usageMetadata = response.usageMetadata;
    const inputTokens = usageMetadata?.promptTokenCount ?? 0;
    const outputTokens = usageMetadata?.candidatesTokenCount ?? 0;

    logger.debug(
      { model: resolvedModel, inputTokens, outputTokens, latencyMs },
      "Google completion response"
    );

    return {
      content,
      model: resolvedModel,
      provider: "google",
      inputTokens,
      outputTokens,
      totalTokens: inputTokens + outputTokens,
      latencyMs,
      costUsd: 0,
    };
  }
}
