import { BaseAgent } from "../base-agent.js";
import {
  codeAssemblyOutputSchema,
  type CodeAssemblyOutput,
} from "./code-assembly.schema.js";
import {
  buildCodeAssemblyPrompt,
  type CodeAssemblyInput,
} from "./code-assembly.prompt.js";
import type { AgentContext } from "../types.js";
import type { TaskType } from "../../llm/types.js";

/**
 * The Code Assembly Agent takes all previous agent outputs and produces
 * a complete, deployable Next.js 15 + Tailwind CSS project — every file,
 * every component, every config, ready for "npm run dev".
 */
export class CodeAssemblyAgent extends BaseAgent<
  CodeAssemblyInput,
  CodeAssemblyOutput
> {
  readonly name = "code-assembly";
  readonly taskType: TaskType = "code-assembly";
  readonly outputSchema = codeAssemblyOutputSchema;

  buildPrompt(input: CodeAssemblyInput, context: AgentContext) {
    return buildCodeAssemblyPrompt(input, context);
  }
}
