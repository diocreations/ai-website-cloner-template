import { BaseAgent } from "../base-agent.js";
import { assetOutputSchema, type AssetOutput } from "./asset.schema.js";
import { buildAssetPrompt } from "./asset.prompt.js";
import type { PlannerOutput } from "../planner/planner.schema.js";
import type { AgentContext } from "../types.js";
import type { TaskType } from "../../llm/types.js";

/**
 * The Asset Agent curates all visual assets: Unsplash images, Lucide icons,
 * favicon emoji, and OG image concept based on the brand plan.
 */
export class AssetAgent extends BaseAgent<PlannerOutput, AssetOutput> {
  readonly name = "asset";
  readonly taskType: TaskType = "asset";
  readonly outputSchema = assetOutputSchema;

  buildPrompt(input: PlannerOutput, context: AgentContext) {
    return buildAssetPrompt(input, context);
  }
}
