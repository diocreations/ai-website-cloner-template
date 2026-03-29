import type { ModelConfig } from "./types.js";
import { logger } from "../utils/logger.js";

/**
 * Estimate the USD cost of a completion call based on token counts
 * and the model's per-million-token pricing.
 */
export function estimateCost(
  modelConfig: ModelConfig,
  inputTokens: number,
  outputTokens: number
): number {
  const inputCost = (inputTokens / 1_000_000) * modelConfig.inputCostPer1M;
  const outputCost = (outputTokens / 1_000_000) * modelConfig.outputCostPer1M;
  const total = inputCost + outputCost;

  logger.debug(
    {
      model: modelConfig.model,
      inputTokens,
      outputTokens,
      inputCost: inputCost.toFixed(6),
      outputCost: outputCost.toFixed(6),
      totalCost: total.toFixed(6),
    },
    "Token cost estimate"
  );

  return total;
}

/**
 * Format a USD cost as a human-readable string with dollar sign.
 */
export function formatCost(usd: number): string {
  if (usd < 0.001) {
    return `$${usd.toFixed(6)}`;
  }
  if (usd < 1) {
    return `$${usd.toFixed(4)}`;
  }
  return `$${usd.toFixed(2)}`;
}

/**
 * Aggregate cost tracker for a full pipeline run.
 */
export class PipelineCostTracker {
  private entries: Array<{
    agent: string;
    model: string;
    inputTokens: number;
    outputTokens: number;
    costUsd: number;
  }> = [];

  record(
    agent: string,
    model: string,
    inputTokens: number,
    outputTokens: number,
    costUsd: number
  ) {
    this.entries.push({ agent, model, inputTokens, outputTokens, costUsd });
  }

  get totalCost(): number {
    return this.entries.reduce((sum, e) => sum + e.costUsd, 0);
  }

  get totalInputTokens(): number {
    return this.entries.reduce((sum, e) => sum + e.inputTokens, 0);
  }

  get totalOutputTokens(): number {
    return this.entries.reduce((sum, e) => sum + e.outputTokens, 0);
  }

  summary(): string {
    const lines = this.entries.map(
      (e) =>
        `  ${e.agent}: ${e.model} | ${e.inputTokens}+${e.outputTokens} tokens | ${formatCost(e.costUsd)}`
    );
    lines.push(
      `  TOTAL: ${this.totalInputTokens}+${this.totalOutputTokens} tokens | ${formatCost(this.totalCost)}`
    );
    return lines.join("\n");
  }
}
