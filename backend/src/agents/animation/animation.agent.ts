import { BaseAgent } from "../base-agent.js";
import {
  animationOutputSchema,
  type AnimationOutput,
} from "./animation.schema.js";
import { buildAnimationPrompt } from "./animation.prompt.js";
import type { UIDesignOutput } from "../ui-design/ui-design.schema.js";
import type { AgentContext } from "../types.js";
import type { TaskType } from "../../llm/types.js";

/**
 * The Animation Agent enhances static React components with tasteful
 * Framer Motion animations: scroll-triggered entrances, stagger effects,
 * hover interactions, and parallax scrolling.
 */
export class AnimationAgent extends BaseAgent<
  UIDesignOutput,
  AnimationOutput
> {
  readonly name = "animation";
  readonly taskType: TaskType = "animation";
  readonly outputSchema = animationOutputSchema;

  buildPrompt(input: UIDesignOutput, context: AgentContext) {
    return buildAnimationPrompt(input, context);
  }
}
