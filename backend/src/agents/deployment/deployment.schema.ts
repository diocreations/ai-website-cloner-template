import { z } from "zod";

export const deploymentInputSchema = z.object({
  files: z
    .array(
      z.object({
        path: z.string(),
        content: z.string(),
        language: z.string(),
      })
    )
    .describe("All project files from the code assembly agent"),
  projectName: z
    .string()
    .describe("Slug-safe project name for deployment"),
  domain: z
    .string()
    .optional()
    .describe("Custom domain to assign, e.g. 'mysite.diocreations.in'"),
});

export type DeploymentInput = z.infer<typeof deploymentInputSchema>;

export const deploymentOutputSchema = z.object({
  repoUrl: z
    .string()
    .describe("GitHub repository URL where the project will be pushed"),
  deployUrl: z
    .string()
    .describe("The live deployment URL"),
  domain: z
    .string()
    .describe("The assigned domain (custom or default subdomain)"),
  status: z
    .enum(["pending", "deploying", "deployed", "failed"])
    .describe("Current deployment status"),
  manifest: z.object({
    totalFiles: z.number().int().describe("Total number of files to deploy"),
    totalSizeBytes: z.number().int().describe("Total size of all files in bytes"),
    framework: z.string().describe("Framework for the deployment platform to detect"),
    buildCommand: z.string().describe("Build command for the deployment platform"),
    outputDirectory: z.string().describe("Build output directory"),
    nodeVersion: z.string().describe("Required Node.js version"),
    environmentVariables: z
      .array(
        z.object({
          key: z.string(),
          value: z.string(),
          description: z.string(),
        })
      )
      .describe("Environment variables needed for the deployed site"),
  }),
  timestamps: z.object({
    createdAt: z.string().describe("ISO timestamp when the deployment was initiated"),
    estimatedCompletionAt: z
      .string()
      .optional()
      .describe("Estimated ISO timestamp for deployment completion"),
  }),
});

export type DeploymentOutput = z.infer<typeof deploymentOutputSchema>;
