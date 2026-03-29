import { BaseAgent } from "../base-agent.js";
import { layoutOutputSchema, type LayoutOutput } from "./layout.schema.js";
import { buildLayoutPrompt } from "./layout.prompt.js";
import type { PlannerOutput } from "../planner/planner.schema.js";
import type { AgentContext } from "../types.js";
import type { TaskType } from "../../llm/types.js";

/**
 * The Layout Agent converts the planner's section list into precise
 * responsive grid layouts with component hierarchies, breakpoint
 * configurations, and container constraints.
 */
export class LayoutAgent extends BaseAgent<PlannerOutput, LayoutOutput> {
  readonly name = "layout";
  readonly taskType: TaskType = "layout";
  readonly outputSchema = layoutOutputSchema;

  buildPrompt(input: PlannerOutput, context: AgentContext) {
    return buildLayoutPrompt(input, context);
  }
}
