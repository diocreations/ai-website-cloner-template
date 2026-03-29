export const PLAN_LIMITS = {
  FREE: { generations: 3, projects: 1 },
  PRO: { generations: 50, projects: 10 },
  ENTERPRISE: { generations: -1, projects: -1 },
} as const;

export const AGENT_NAMES = [
  "planner",
  "layout",
  "copywriting",
  "styling",
  "imagery",
  "assembler",
  "reviewer",
] as const;

export type AgentName = (typeof AGENT_NAMES)[number];

export const MODEL_MAPPINGS: Record<string, { provider: string; model: string }> = {
  planner: { provider: "openai", model: "gpt-4o" },
  layout: { provider: "anthropic", model: "claude-sonnet-4-20250514" },
  copywriting: { provider: "openai", model: "gpt-4o" },
  styling: { provider: "openai", model: "gpt-4o-mini" },
  imagery: { provider: "openai", model: "gpt-4o-mini" },
  assembler: { provider: "anthropic", model: "claude-sonnet-4-20250514" },
  reviewer: { provider: "google", model: "gemini-2.0-flash" },
} as const;

export const MAX_PROMPT_LENGTH = 2000;
export const DEFAULT_PAGE_LIMIT = 20;
export const MAX_PAGE_LIMIT = 100;
