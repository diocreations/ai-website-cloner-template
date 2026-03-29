/**
 * Core type definitions for the LLM orchestration engine.
 */

export type TaskType =
  | "planning"
  | "layout"
  | "copywriting"
  | "ui-design"
  | "animation"
  | "asset"
  | "code-assembly"
  | "refinement";

export type Provider = "openai" | "anthropic" | "google";

export interface ModelConfig {
  provider: Provider;
  model: string;
  inputCostPer1M: number;
  outputCostPer1M: number;
  maxTokens: number;
}

export interface LLMRequest {
  taskType: TaskType;
  systemPrompt: string;
  userPrompt: string;
  responseFormat?: "json" | "text";
  temperature?: number;
  maxOutputTokens?: number;
}

export interface LLMResponse {
  content: string;
  model: string;
  provider: Provider;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  latencyMs: number;
  costUsd: number;
}

/**
 * Contract every LLM provider adapter must implement.
 */
export interface LLMProvider {
  readonly name: Provider;

  /**
   * Send a completion request to the provider.
   * @param apiKey - Decrypted API key
   * @param systemPrompt - System-level instructions
   * @param userPrompt - User-level input
   * @param model - Provider-specific model identifier
   * @param options - Additional generation options
   */
  complete(
    apiKey: string,
    systemPrompt: string,
    userPrompt: string,
    model: string,
    options: {
      responseFormat?: "json" | "text";
      temperature?: number;
      maxOutputTokens?: number;
    }
  ): Promise<LLMResponse>;
}
