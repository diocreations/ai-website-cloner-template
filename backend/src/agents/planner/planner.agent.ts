import { BaseAgent } from "../base-agent.js";
import { plannerOutputSchema, type PlannerOutput } from "./planner.schema.js";
import { buildPlannerPrompt } from "./planner.prompt.js";
import type { AgentContext } from "../types.js";
import type { TaskType } from "../../llm/types.js";

/**
 * The Planner Agent analyses the user's business description and produces
 * a structured website plan covering sections, colors, typography, tone,
 * features, and target audience. This plan drives every downstream agent.
 */
export class PlannerAgent extends BaseAgent<unknown, PlannerOutput> {
  readonly name = "planner";
  readonly taskType: TaskType = "planning";
  readonly outputSchema = plannerOutputSchema;

  buildPrompt(input: unknown, context: AgentContext) {
    return buildPlannerPrompt(input, context);
  }
}
