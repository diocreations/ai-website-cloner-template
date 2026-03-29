import { BaseAgent } from "../base-agent.js";
import {
  uiDesignOutputSchema,
  type UIDesignOutput,
} from "./ui-design.schema.js";
import {
  buildUIDesignPrompt,
  type UIDesignInput,
} from "./ui-design.prompt.js";
import type { AgentContext } from "../types.js";
import type { TaskType } from "../../llm/types.js";

/**
 * The UI Design Agent generates production-ready React + Tailwind CSS
 * components for every section, incorporating modern visual design
 * patterns like gradients, glassmorphism, shadows, and responsive grids.
 */
export class UIDesignAgent extends BaseAgent<UIDesignInput, UIDesignOutput> {
  readonly name = "ui-design";
  readonly taskType: TaskType = "ui-design";
  readonly outputSchema = uiDesignOutputSchema;

  buildPrompt(input: UIDesignInput, context: AgentContext) {
    return buildUIDesignPrompt(input, context);
  }
}
