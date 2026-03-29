import type { DeploymentInput, DeploymentOutput } from "./deployment.schema.js";
import { logger } from "../../utils/logger.js";

/**
 * The Deployment Agent creates a deployment manifest from the assembled
 * project files. It does NOT call any LLM — it performs deterministic
 * computation to produce the deployment configuration.
 *
 * Actual infrastructure operations (GitHub repo creation, Vercel/CF Pages
 * deployment) are handled by the infrastructure layer, not this agent.
 */
export class DeploymentAgent {
  readonly name = "deployment";

  /**
   * Generate a deployment manifest from the code assembly output.
   */
  async execute(input: DeploymentInput): Promise<DeploymentOutput> {
    const start = performance.now();

    logger.info(
      {
        projectName: input.projectName,
        fileCount: input.files.length,
        domain: input.domain,
      },
      "Generating deployment manifest"
    );

    const totalSizeBytes = input.files.reduce(
      (sum, file) => sum + Buffer.byteLength(file.content, "utf8"),
      0
    );

    const slugifiedName = input.projectName
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");

    const defaultDomain = `${slugifiedName}.diocreations.in`;
    const assignedDomain = input.domain ?? defaultDomain;
    const repoUrl = `https://github.com/diocreations/${slugifiedName}`;
    const deployUrl = `https://${assignedDomain}`;

    const now = new Date();
    const estimatedCompletion = new Date(now.getTime() + 120_000); // ~2 minutes

    const result: DeploymentOutput = {
      repoUrl,
      deployUrl,
      domain: assignedDomain,
      status: "pending",
      manifest: {
        totalFiles: input.files.length,
        totalSizeBytes,
        framework: "nextjs",
        buildCommand: "npm run build",
        outputDirectory: ".next",
        nodeVersion: "20",
        environmentVariables: [
          {
            key: "NEXT_PUBLIC_SITE_URL",
            value: deployUrl,
            description: "Public URL of the deployed site for absolute links and OG tags",
          },
        ],
      },
      timestamps: {
        createdAt: now.toISOString(),
        estimatedCompletionAt: estimatedCompletion.toISOString(),
      },
    };

    const durationMs = Math.round(performance.now() - start);

    logger.info(
      {
        projectName: input.projectName,
        domain: assignedDomain,
        totalFiles: input.files.length,
        totalSizeBytes,
        durationMs,
      },
      "Deployment manifest generated"
    );

    return result;
  }
}
