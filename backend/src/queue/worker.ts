import { Worker, Queue } from "bullmq";
import type IORedis from "ioredis";
import { logger } from "../utils/logger.js";

export function createQueue(name: string, connection: IORedis): Queue {
  return new Queue(name, {
    connection,
    defaultJobOptions: {
      removeOnComplete: { count: 1000 },
      removeOnFail: { count: 5000 },
      attempts: 3,
      backoff: {
        type: "exponential",
        delay: 2000,
      },
    },
  });
}

export interface QueueInstances {
  generationQueue: Queue;
  deploymentQueue: Queue;
  cleanupQueue: Queue;
}

export interface WorkerInstances {
  generationWorker: Worker;
  deploymentWorker: Worker;
  cleanupWorker: Worker;
}

export function createQueues(connection: IORedis): QueueInstances {
  const generationQueue = createQueue("generation", connection);
  const deploymentQueue = createQueue("deployment", connection);
  const cleanupQueue = createQueue("cleanup", connection);

  return { generationQueue, deploymentQueue, cleanupQueue };
}

export function startWorkers(connection: IORedis): WorkerInstances {
  const generationWorker = new Worker(
    "generation",
    async (job) => {
      const { handleGenerationJob } = await import(
        "./jobs/generation.job.js"
      );
      return handleGenerationJob(job);
    },
    {
      connection,
      concurrency: 5,
      limiter: {
        max: 10,
        duration: 60_000,
      },
    }
  );

  const deploymentWorker = new Worker(
    "deployment",
    async (job) => {
      const { handleDeploymentJob } = await import(
        "./jobs/deployment.job.js"
      );
      return handleDeploymentJob(job);
    },
    {
      connection,
      concurrency: 3,
      limiter: {
        max: 5,
        duration: 60_000,
      },
    }
  );

  const cleanupWorker = new Worker(
    "cleanup",
    async (job) => {
      const { handleCleanupJob } = await import("./jobs/cleanup.job.js");
      return handleCleanupJob(job);
    },
    {
      connection,
      concurrency: 1,
    }
  );

  attachWorkerEvents(generationWorker, "generation");
  attachWorkerEvents(deploymentWorker, "deployment");
  attachWorkerEvents(cleanupWorker, "cleanup");

  logger.info("All BullMQ workers started");

  return { generationWorker, deploymentWorker, cleanupWorker };
}

function attachWorkerEvents(worker: Worker, queueName: string): void {
  worker.on("completed", (job) => {
    logger.info(
      { queue: queueName, jobId: job.id, jobName: job.name },
      "Job completed"
    );
  });

  worker.on("failed", (job, error) => {
    logger.error(
      {
        queue: queueName,
        jobId: job?.id,
        jobName: job?.name,
        err: error.message,
        attemptsMade: job?.attemptsMade,
      },
      "Job failed"
    );
  });

  worker.on("stalled", (jobId) => {
    logger.warn({ queue: queueName, jobId }, "Job stalled");
  });

  worker.on("error", (error) => {
    logger.error({ queue: queueName, err: error.message }, "Worker error");
  });
}

export async function scheduleCleanupJob(cleanupQueue: Queue): Promise<void> {
  const existingRepeatableJobs = await cleanupQueue.getRepeatableJobs();

  for (const repeatableJob of existingRepeatableJobs) {
    await cleanupQueue.removeRepeatableByKey(repeatableJob.key);
  }

  await cleanupQueue.add(
    "stale-generation-cleanup",
    { maxAgeHours: 24 },
    {
      repeat: {
        pattern: "0 */6 * * *",
      },
      removeOnComplete: { count: 10 },
      removeOnFail: { count: 50 },
    }
  );

  logger.info("Scheduled cleanup job to run every 6 hours");
}

export async function gracefulShutdown(
  workers: WorkerInstances,
  queues: QueueInstances
): Promise<void> {
  logger.info("Shutting down BullMQ workers and queues...");

  await Promise.all([
    workers.generationWorker.close(),
    workers.deploymentWorker.close(),
    workers.cleanupWorker.close(),
  ]);

  await Promise.all([
    queues.generationQueue.close(),
    queues.deploymentQueue.close(),
    queues.cleanupQueue.close(),
  ]);

  logger.info("All BullMQ workers and queues shut down");
}
