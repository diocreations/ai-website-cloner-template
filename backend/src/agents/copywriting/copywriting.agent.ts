import { BaseAgent } from "../base-agent.js";
import {
  copywritingOutputSchema,
  type CopywritingOutput,
} from "./copywriting.schema.js";
import {
  buildCopywritingPrompt,
  type CopywritingInput,
} from "./copywriting.prompt.js";
import type { AgentContext } from "../types.js";
import type { TaskType } from "../../llm/types.js";

/**
 * The Copywriting Agent generates compelling, conversion-optimised
 * website copy for every section — headlines, body text, CTAs,
 * testimonials, and pricing tiers.
 */
export class CopywritingAgent extends BaseAgent<
  CopywritingInput,
  CopywritingOutput
> {
  readonly name = "copywriting";
  readonly taskType: TaskType = "copywriting";
  readonly outputSchema = copywritingOutputSchema;

  buildPrompt(input: CopywritingInput, context: AgentContext) {
    return buildCopywritingPrompt(input, context);
  }
}
