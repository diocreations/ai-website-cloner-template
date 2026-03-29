import type { TaskType, ModelConfig } from "./types.js";

/**
 * Routing entry for a task type: a primary model and ordered fallbacks.
 */
export interface RouteEntry {
  primary: ModelConfig;
  fallbacks: ModelConfig[];
}

/**
 * Cost-optimised model routing table.
 * Each task type maps to a primary model chosen for price/quality balance
 * and a set of fallbacks that activate when the primary fails.
 *
 * Prices are per 1M tokens (input / output) as of March 2026.
 */
export const MODEL_ROUTING: Record<TaskType, RouteEntry> = {
  planning: {
    primary: {
      provider: "google",
      model: "gemini-flash",
      inputCostPer1M: 0.075,
      outputCostPer1M: 0.3,
      maxTokens: 8192,
    },
    fallbacks: [
      {
        provider: "openai",
        model: "gpt-4o-mini",
        inputCostPer1M: 0.15,
        outputCostPer1M: 0.6,
        maxTokens: 4096,
      },
      {
        provider: "anthropic",
        model: "claude-haiku",
        inputCostPer1M: 0.8,
        outputCostPer1M: 4.0,
        maxTokens: 4096,
      },
    ],
  },

  layout: {
    primary: {
      provider: "openai",
      model: "gpt-4o-mini",
      inputCostPer1M: 0.15,
      outputCostPer1M: 0.6,
      maxTokens: 4096,
    },
    fallbacks: [
      {
        provider: "anthropic",
        model: "claude-haiku",
        inputCostPer1M: 0.8,
        outputCostPer1M: 4.0,
        maxTokens: 4096,
      },
      {
        provider: "google",
        model: "gemini-flash",
        inputCostPer1M: 0.075,
        outputCostPer1M: 0.3,
        maxTokens: 8192,
      },
    ],
  },

  copywriting: {
    primary: {
      provider: "anthropic",
      model: "claude-sonnet-4",
      inputCostPer1M: 3.0,
      outputCostPer1M: 15.0,
      maxTokens: 4096,
    },
    fallbacks: [
      {
        provider: "openai",
        model: "gpt-4o",
        inputCostPer1M: 2.5,
        outputCostPer1M: 10.0,
        maxTokens: 4096,
      },
      {
        provider: "google",
        model: "gemini-pro",
        inputCostPer1M: 1.25,
        outputCostPer1M: 5.0,
        maxTokens: 8192,
      },
    ],
  },

  "ui-design": {
    primary: {
      provider: "openai",
      model: "gpt-4o-mini",
      inputCostPer1M: 0.15,
      outputCostPer1M: 0.6,
      maxTokens: 4096,
    },
    fallbacks: [
      {
        provider: "anthropic",
        model: "claude-sonnet-4",
        inputCostPer1M: 3.0,
        outputCostPer1M: 15.0,
        maxTokens: 4096,
      },
      {
        provider: "google",
        model: "gemini-pro",
        inputCostPer1M: 1.25,
        outputCostPer1M: 5.0,
        maxTokens: 8192,
      },
    ],
  },

  animation: {
    primary: {
      provider: "openai",
      model: "gpt-4o-mini",
      inputCostPer1M: 0.15,
      outputCostPer1M: 0.6,
      maxTokens: 4096,
    },
    fallbacks: [
      {
        provider: "anthropic",
        model: "claude-haiku",
        inputCostPer1M: 0.8,
        outputCostPer1M: 4.0,
        maxTokens: 4096,
      },
      {
        provider: "google",
        model: "gemini-flash",
        inputCostPer1M: 0.075,
        outputCostPer1M: 0.3,
        maxTokens: 8192,
      },
    ],
  },

  asset: {
    primary: {
      provider: "google",
      model: "gemini-flash",
      inputCostPer1M: 0.075,
      outputCostPer1M: 0.3,
      maxTokens: 8192,
    },
    fallbacks: [
      {
        provider: "openai",
        model: "gpt-4o-mini",
        inputCostPer1M: 0.15,
        outputCostPer1M: 0.6,
        maxTokens: 4096,
      },
      {
        provider: "anthropic",
        model: "claude-haiku",
        inputCostPer1M: 0.8,
        outputCostPer1M: 4.0,
        maxTokens: 4096,
      },
    ],
  },

  "code-assembly": {
    primary: {
      provider: "openai",
      model: "gpt-4o",
      inputCostPer1M: 2.5,
      outputCostPer1M: 10.0,
      maxTokens: 4096,
    },
    fallbacks: [
      {
        provider: "anthropic",
        model: "claude-sonnet-4",
        inputCostPer1M: 3.0,
        outputCostPer1M: 15.0,
        maxTokens: 4096,
      },
      {
        provider: "google",
        model: "gemini-pro",
        inputCostPer1M: 1.25,
        outputCostPer1M: 5.0,
        maxTokens: 8192,
      },
    ],
  },

  refinement: {
    primary: {
      provider: "anthropic",
      model: "claude-opus-4",
      inputCostPer1M: 15.0,
      outputCostPer1M: 75.0,
      maxTokens: 4096,
    },
    fallbacks: [
      {
        provider: "openai",
        model: "gpt-4o",
        inputCostPer1M: 2.5,
        outputCostPer1M: 10.0,
        maxTokens: 4096,
      },
      {
        provider: "google",
        model: "gemini-pro",
        inputCostPer1M: 1.25,
        outputCostPer1M: 5.0,
        maxTokens: 8192,
      },
    ],
  },
};

/**
 * Get the routing entry (primary + fallbacks) for a given task type.
 */
export function getRoute(taskType: TaskType): RouteEntry {
  const route = MODEL_ROUTING[taskType];
  if (!route) {
    throw new Error(`No model route configured for task type: ${taskType}`);
  }
  return route;
}
