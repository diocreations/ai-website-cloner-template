import type { Job } from "bullmq";
import prisma from "../../db/client.js";
import { logger } from "../../utils/logger.js";
import { emitGenerationFailed } from "../events.js";

export interface CleanupJobData {
  maxAgeHours: number;
}

export interface CleanupJobResult {
  timedOutGenerations: number;
  timedOutSteps: number;
  resetApiKeyCounters: number;
}

export async function handleCleanupJob(
  job: Job<CleanupJobData>
): Promise<CleanupJobResult> {
  const maxAgeHours = job.data.maxAgeHours ?? 24;
  const cutoff = new Date(Date.now() - maxAgeHours * 60 * 60 * 1000);

  const jobLogger = logger.child({ jobId: job.id, maxAgeHours });

  jobLogger.info("Starting cleanup job");

  const staleGenerations = await prisma.generation.findMany({
    where: {
      status: { in: ["QUEUED", "RUNNING"] },
      createdAt: { lt: cutoff },
    },
    select: { id: true, userId: true, status: true, createdAt: true },
  });

  let timedOutGenerations = 0;
  let timedOutSteps = 0;

  for (const generation of staleGenerations) {
    try {
      await prisma.generation.update({
        where: { id: generation.id },
        data: {
          status: "FAILED",
          errorMessage: `Timed out after ${maxAgeHours} hours`,
          completedAt: new Date(),
        },
      });

      const staleSteps = await prisma.generationStep.updateMany({
        where: {
          generationId: generation.id,
          status: { in: ["PENDING", "RUNNING"] },
        },
        data: {
          status: "FAILED",
          errorMessage: "Parent generation timed out",
          completedAt: new Date(),
        },
      });

      timedOutSteps += staleSteps.count;
      timedOutGenerations++;

      emitGenerationFailed(generation.id, {
        error: `Generation timed out after ${maxAgeHours} hours`,
      });

      jobLogger.info(
        {
          generationId: generation.id,
          userId: generation.userId,
          staleSteps: staleSteps.count,
        },
        "Timed out stale generation"
      );
    } catch (error) {
      jobLogger.error(
        { generationId: generation.id, err: error },
        "Failed to clean up stale generation"
      );
    }
  }

  const staleDeployments = await prisma.deployment.findMany({
    where: {
      status: { in: ["QUEUED", "BUILDING", "DEPLOYING"] },
      createdAt: { lt: cutoff },
    },
    select: { id: true },
  });

  let timedOutDeployments = 0;

  for (const deployment of staleDeployments) {
    try {
      await prisma.deployment.update({
        where: { id: deployment.id },
        data: {
          status: "FAILED",
          buildLogs: `Timed out after ${maxAgeHours} hours`,
          completedAt: new Date(),
        },
      });
      timedOutDeployments++;
    } catch (error) {
      jobLogger.error(
        { deploymentId: deployment.id, err: error },
        "Failed to clean up stale deployment"
      );
    }
  }

  let resetApiKeyCounters = 0;

  const now = new Date();
  const isNewDay = now.getHours() === 0 && now.getMinutes() < 30;

  if (isNewDay) {
    const resetResult = await prisma.apiKeyVault.updateMany({
      where: {
        OR: [
          { requestsToday: { gt: 0 } },
          { errorsToday: { gt: 0 } },
        ],
      },
      data: {
        requestsToday: 0,
        errorsToday: 0,
      },
    });

    resetApiKeyCounters = resetResult.count;

    jobLogger.info(
      { resetCount: resetApiKeyCounters },
      "Reset daily API key counters"
    );
  }

  const result: CleanupJobResult = {
    timedOutGenerations,
    timedOutSteps,
    resetApiKeyCounters,
  };

  jobLogger.info(
    {
      timedOutGenerations,
      timedOutSteps,
      timedOutDeployments,
      resetApiKeyCounters,
    },
    "Cleanup job completed"
  );

  return result;
}
