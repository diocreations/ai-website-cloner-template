import type { AgentContext, AgentResult } from "./types.js";
import type { FallbackExecutor } from "../llm/fallback.js";
import { PipelineCostTracker } from "../llm/token-tracker.js";
import { logger } from "../utils/logger.js";

import { PlannerAgent } from "./planner/planner.agent.js";
import type { PlannerOutput } from "./planner/planner.schema.js";
import { LayoutAgent } from "./layout/layout.agent.js";
import type { LayoutOutput } from "./layout/layout.schema.js";
import { CopywritingAgent } from "./copywriting/copywriting.agent.js";
import type { CopywritingOutput } from "./copywriting/copywriting.schema.js";
import { UIDesignAgent } from "./ui-design/ui-design.agent.js";
import type { UIDesignOutput } from "./ui-design/ui-design.schema.js";
import { AnimationAgent } from "./animation/animation.agent.js";
import type { AnimationOutput } from "./animation/animation.schema.js";
import { AssetAgent } from "./asset/asset.agent.js";
import type { AssetOutput } from "./asset/asset.schema.js";
import { CodeAssemblyAgent } from "./code-assembly/code-assembly.agent.js";
import type { CodeAssemblyOutput } from "./code-assembly/code-assembly.schema.js";
import { DeploymentAgent } from "./deployment/deployment.agent.js";
import type { DeploymentOutput } from "./deployment/deployment.schema.js";

/**
 * Complete pipeline result containing every agent's output.
 */
export interface PipelineResult {
  plan: PlannerOutput;
  layout: LayoutOutput;
  copy: CopywritingOutput;
  uiDesign: UIDesignOutput;
  animation: AnimationOutput;
  assets: AssetOutput;
  code: CodeAssemblyOutput;
  deployment: DeploymentOutput;
  costSummary: string;
  totalCostUsd: number;
  totalDurationMs: number;
}

/**
 * Orchestrates the full website generation DAG:
 *
 * 1. Planner (0-12%)
 * 2. Layout (12-25%)
 * 3. PARALLEL: Copywriting + UI Design + Asset (25-60%)
 * 4. Animation (60-75%)
 * 5. Code Assembly (75-95%)
 * 6. Deployment manifest (95-100%)
 */
export class GenerationPipeline {
  private plannerAgent = new PlannerAgent();
  private layoutAgent = new LayoutAgent();
  private copywritingAgent = new CopywritingAgent();
  private uiDesignAgent = new UIDesignAgent();
  private animationAgent = new AnimationAgent();
  private assetAgent = new AssetAgent();
  private codeAssemblyAgent = new CodeAssemblyAgent();
  private deploymentAgent = new DeploymentAgent();

  constructor(private executor: FallbackExecutor) {}

  /**
   * Execute the full generation pipeline from user prompt to deployable project.
   */
  async execute(
    userPrompt: string,
    generationId: string,
    onProgress: (percent: number, message: string) => void
  ): Promise<PipelineResult> {
    const pipelineStart = performance.now();
    const costTracker = new PipelineCostTracker();

    const context: AgentContext = {
      userPrompt,
      generationId,
      previousOutputs: {},
      onProgress,
    };

    logger.info({ generationId }, "Starting generation pipeline");

    // ---- Step 1: Planner (0% -> 12%) ----
    onProgress(0, "Analyzing your business and planning the website...");
    const planResult = await this.plannerAgent.execute(
      null,
      context,
      this.executor
    );
    const plan = planResult.data;
    context.previousOutputs["planner"] = plan;
    costTracker.record(
      "planner",
      planResult.llmResponse.model,
      planResult.llmResponse.inputTokens,
      planResult.llmResponse.outputTokens,
      planResult.costUsd
    );
    onProgress(12, "Website plan created");

    logger.info(
      {
        generationId,
        businessType: plan.businessType,
        sections: plan.sections.length,
      },
      "Planner completed"
    );

    // ---- Step 2: Layout (12% -> 25%) ----
    onProgress(12, "Designing responsive page layouts...");
    const layoutResult = await this.layoutAgent.execute(
      plan,
      context,
      this.executor
    );
    const layout = layoutResult.data;
    context.previousOutputs["layout"] = layout;
    costTracker.record(
      "layout",
      layoutResult.llmResponse.model,
      layoutResult.llmResponse.inputTokens,
      layoutResult.llmResponse.outputTokens,
      layoutResult.costUsd
    );
    onProgress(25, "Layouts designed");

    // ---- Step 3: PARALLEL: Copywriting + UI Design + Asset (25% -> 60%) ----
    onProgress(25, "Writing copy, designing components, and selecting assets...");

    const [copyResult, uiDesignResult, assetResult] = await Promise.all([
      this.copywritingAgent.execute(
        { plan, layout },
        context,
        this.executor
      ),
      this.uiDesignAgent.execute(
        { plan, layout, copy: { sections: [] } as CopywritingOutput },
        context,
        this.executor
      ),
      this.assetAgent.execute(plan, context, this.executor),
    ]);

    const copy = copyResult.data;
    const uiDesign = uiDesignResult.data;
    const assets = assetResult.data;
    context.previousOutputs["copywriting"] = copy;
    context.previousOutputs["ui-design"] = uiDesign;
    context.previousOutputs["asset"] = assets;

    costTracker.record(
      "copywriting",
      copyResult.llmResponse.model,
      copyResult.llmResponse.inputTokens,
      copyResult.llmResponse.outputTokens,
      copyResult.costUsd
    );
    costTracker.record(
      "ui-design",
      uiDesignResult.llmResponse.model,
      uiDesignResult.llmResponse.inputTokens,
      uiDesignResult.llmResponse.outputTokens,
      uiDesignResult.costUsd
    );
    costTracker.record(
      "asset",
      assetResult.llmResponse.model,
      assetResult.llmResponse.inputTokens,
      assetResult.llmResponse.outputTokens,
      assetResult.costUsd
    );
    onProgress(60, "Copy written, components designed, assets selected");

    // ---- Step 4: Animation (60% -> 75%) ----
    onProgress(60, "Adding scroll animations and micro-interactions...");
    const animationResult = await this.animationAgent.execute(
      uiDesign,
      context,
      this.executor
    );
    const animation = animationResult.data;
    context.previousOutputs["animation"] = animation;
    costTracker.record(
      "animation",
      animationResult.llmResponse.model,
      animationResult.llmResponse.inputTokens,
      animationResult.llmResponse.outputTokens,
      animationResult.costUsd
    );
    onProgress(75, "Animations applied");

    // ---- Step 5: Code Assembly (75% -> 95%) ----
    onProgress(75, "Assembling the complete Next.js project...");
    const codeResult = await this.codeAssemblyAgent.execute(
      { plan, layout, copy, animation, assets },
      context,
      this.executor
    );
    const code = codeResult.data;
    context.previousOutputs["code-assembly"] = code;
    costTracker.record(
      "code-assembly",
      codeResult.llmResponse.model,
      codeResult.llmResponse.inputTokens,
      codeResult.llmResponse.outputTokens,
      codeResult.costUsd
    );
    onProgress(95, "Project assembled");

    // ---- Step 6: Deployment Manifest (95% -> 100%) ----
    onProgress(95, "Preparing deployment configuration...");
    const slugifiedName = plan.businessName
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");

    const deployment = await this.deploymentAgent.execute({
      files: code.files,
      projectName: slugifiedName,
    });
    onProgress(100, "Website generation complete!");

    const totalDurationMs = Math.round(performance.now() - pipelineStart);
    const costSummary = costTracker.summary();

    logger.info(
      {
        generationId,
        totalDurationMs,
        totalCostUsd: costTracker.totalCost.toFixed(4),
        totalInputTokens: costTracker.totalInputTokens,
        totalOutputTokens: costTracker.totalOutputTokens,
        fileCount: code.files.length,
      },
      "Generation pipeline completed"
    );

    return {
      plan,
      layout,
      copy,
      uiDesign,
      animation,
      assets,
      code,
      deployment,
      costSummary,
      totalCostUsd: costTracker.totalCost,
      totalDurationMs,
    };
  }
}
