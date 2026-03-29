import "dotenv/config";
import { createServer } from "node:http";
import IORedis from "ioredis";
import app from "./server/app.js";
import { env } from "./config/env.js";
import { prisma } from "./db/client.js";
import logger from "./utils/logger.js";
import { createWebSocketServer } from "./websocket/server.js";
import {
  createQueues,
  startWorkers,
  scheduleCleanupJob,
  gracefulShutdown,
  type QueueInstances,
  type WorkerInstances,
} from "./queue/worker.js";

const httpServer = createServer(app);

// ─── WebSocket ──────────────────────────────────────────
const io = createWebSocketServer(httpServer, env.CORS_ORIGINS.split(","));

// ─── BullMQ Queues + Workers ────────────────────────────
let queues: QueueInstances | null = null;
let workers: WorkerInstances | null = null;

try {
  const redis = new IORedis(env.REDIS_URL, { maxRetriesPerRequest: null });
  queues = createQueues(redis);
  workers = startWorkers(redis);
  await scheduleCleanupJob(queues.cleanupQueue);
  logger.info("BullMQ queues and workers initialized");
} catch (err) {
  logger.warn({ err }, "Redis not available — BullMQ workers disabled (generation jobs will not process)");
}

// ─── Export queues for use in services ──────────────────
export { queues };

const port = env.PORT;

httpServer.listen(port, () => {
  logger.info(`Server running on port ${port}`);
});

// ─── Graceful Shutdown ──────────────────────────────────

async function shutdown(signal: string) {
  logger.info(`Received ${signal}, shutting down gracefully...`);

  if (workers && queues) {
    await gracefulShutdown(workers, queues);
  }

  httpServer.close(async () => {
    logger.info("HTTP server closed");
    await prisma.$disconnect();
    logger.info("Prisma disconnected");
    process.exit(0);
  });

  // Force exit after 10 seconds
  setTimeout(() => {
    logger.error("Forced shutdown after timeout");
    process.exit(1);
  }, 10_000);
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

export { httpServer, io };
