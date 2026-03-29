import type { LLMRequest, LLMResponse, LLMProvider, ModelConfig, Provider } from "./types.js";
import type { KeyManager } from "../vault/key-manager.js";
import { getRoute } from "./router.js";
import { estimateCost } from "./token-tracker.js";
import { logger } from "../utils/logger.js";

const MAX_ATTEMPTS = 3;

/**
 * Executes LLM requests with automatic fallback across providers and keys.
 *
 * Strategy:
 * 1. Try the primary model for the task type.
 * 2. On failure, try a different key for the same provider (if available).
 * 3. On failure, try the next fallback model from a different provider.
 * 4. Give up after MAX_ATTEMPTS total attempts.
 */
export class FallbackExecutor {
  private providerMap: Map<Provider, LLMProvider>;

  constructor(
    providers: LLMProvider[],
    private keyManager: KeyManager
  ) {
    this.providerMap = new Map();
    for (const provider of providers) {
      this.providerMap.set(provider.name, provider);
    }
  }

  /**
   * Execute an LLM request with fallback across providers and keys.
   */
  async execute(request: LLMRequest): Promise<LLMResponse> {
    const route = getRoute(request.taskType);
    const candidates: ModelConfig[] = [route.primary, ...route.fallbacks];
    const errors: Array<{ model: string; provider: Provider; error: string }> = [];
    let attempts = 0;

    for (const candidate of candidates) {
      if (attempts >= MAX_ATTEMPTS) break;

      const provider = this.providerMap.get(candidate.provider);
      if (!provider) {
        logger.warn(
          { provider: candidate.provider },
          "Provider adapter not registered, skipping"
        );
        continue;
      }

      const keyResult = await this.keyManager.getKey(candidate.provider);
      if (!keyResult) {
        logger.warn(
          { provider: candidate.provider },
          "No active API key available, skipping to next fallback"
        );
        continue;
      }

      attempts++;
      const attemptLabel = `attempt ${attempts}/${MAX_ATTEMPTS}`;

      try {
        logger.info(
          {
            taskType: request.taskType,
            provider: candidate.provider,
            model: candidate.model,
            attempt: attemptLabel,
          },
          "Executing LLM request"
        );

        const response = await provider.complete(
          keyResult.apiKey,
          request.systemPrompt,
          request.userPrompt,
          candidate.model,
          {
            responseFormat: request.responseFormat,
            temperature: request.temperature,
            maxOutputTokens: request.maxOutputTokens ?? candidate.maxTokens,
          }
        );

        const costUsd = estimateCost(
          candidate,
          response.inputTokens,
          response.outputTokens
        );

        await this.keyManager.recordUsage(keyResult.id, {
          tokens: response.totalTokens,
          latencyMs: response.latencyMs,
          success: true,
        });

        logger.info(
          {
            taskType: request.taskType,
            provider: candidate.provider,
            model: candidate.model,
            latencyMs: response.latencyMs,
            tokens: response.totalTokens,
            costUsd: costUsd.toFixed(6),
          },
          "LLM request completed successfully"
        );

        return { ...response, costUsd };
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : String(err);

        logger.error(
          {
            taskType: request.taskType,
            provider: candidate.provider,
            model: candidate.model,
            attempt: attemptLabel,
            error: errorMessage,
          },
          "LLM request failed"
        );

        errors.push({
          model: candidate.model,
          provider: candidate.provider,
          error: errorMessage,
        });

        await this.keyManager.recordUsage(keyResult.id, {
          tokens: 0,
          latencyMs: 0,
          success: false,
          error: errorMessage,
        });
      }
    }

    const summary = errors
      .map((e) => `${e.provider}/${e.model}: ${e.error}`)
      .join("; ");

    throw new Error(
      `All ${attempts} LLM attempts failed for task "${request.taskType}": ${summary}`
    );
  }
}
