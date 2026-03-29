import type { Server as SocketIOServer } from "socket.io";
import { logger } from "../utils/logger.js";

let io: SocketIOServer | null = null;

export function setSocketServer(socketServer: SocketIOServer): void {
  io = socketServer;
  logger.info("Socket.IO server registered with event bridge");
}

export function getSocketServer(): SocketIOServer | null {
  return io;
}

export interface GenerationProgressData {
  progress: number;
  currentStep: string;
  message: string;
}

export interface DeploymentStatusData {
  status: string;
  url?: string;
  error?: string;
}

export function emitGenerationProgress(
  generationId: string,
  data: GenerationProgressData
): void {
  if (!io) {
    logger.warn(
      { generationId },
      "Cannot emit generation progress: Socket.IO server not registered"
    );
    return;
  }

  io.to(`generation:${generationId}`).emit("generation:progress", {
    generationId,
    ...data,
    timestamp: new Date().toISOString(),
  });

  logger.debug(
    { generationId, progress: data.progress, step: data.currentStep },
    "Emitted generation progress"
  );
}

export function emitGenerationCompleted(
  generationId: string,
  data: { projectId?: string; duration?: number }
): void {
  if (!io) return;

  io.to(`generation:${generationId}`).emit("generation:completed", {
    generationId,
    ...data,
    timestamp: new Date().toISOString(),
  });

  logger.debug({ generationId }, "Emitted generation completed");
}

export function emitGenerationFailed(
  generationId: string,
  data: { error: string }
): void {
  if (!io) return;

  io.to(`generation:${generationId}`).emit("generation:failed", {
    generationId,
    ...data,
    timestamp: new Date().toISOString(),
  });

  logger.debug({ generationId }, "Emitted generation failed");
}

export function emitDeploymentStatus(
  deploymentId: string,
  data: DeploymentStatusData
): void {
  if (!io) {
    logger.warn(
      { deploymentId },
      "Cannot emit deployment status: Socket.IO server not registered"
    );
    return;
  }

  io.to(`deployment:${deploymentId}`).emit("deployment:status", {
    deploymentId,
    ...data,
    timestamp: new Date().toISOString(),
  });

  logger.debug(
    { deploymentId, status: data.status },
    "Emitted deployment status"
  );
}
