import type { TaskType, LLMResponse } from "../llm/types.js";

/**
 * Shared context passed through the generation pipeline.
 */
export interface AgentContext {
  /** The original user prompt describing their business / website needs. */
  userPrompt: string;

  /** Unique identifier for this generation run. */
  generationId: string;

  /** Accumulated outputs from previous agents in the pipeline. */
  previousOutputs: Record<string, unknown>;

  /** Callback to report progress (0-100) with an optional status message. */
  onProgress: (percent: number, message: string) => void;
}

/**
 * Standardised result envelope returned by every agent.
 */
export interface AgentResult<T> {
  /** The agent's name for logging and tracking. */
  agentName: string;

  /** Which LLM task type was used. */
  taskType: TaskType;

  /** The validated, typed output data. */
  data: T;

  /** Raw LLM response metadata. */
  llmResponse: LLMResponse;

  /** Wall-clock duration in milliseconds. */
  durationMs: number;

  /** Estimated cost in USD. */
  costUsd: number;
}
