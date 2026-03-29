import { Server as SocketIOServer } from "socket.io";
import type { Server as HTTPServer } from "http";
import { logger } from "../utils/logger.js";
import { setSocketServer } from "../queue/events.js";

interface SocketAuthData {
  userId?: string;
  token?: string;
}

export function createWebSocketServer(
  httpServer: HTTPServer,
  corsOrigins: string[]
): SocketIOServer {
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: corsOrigins,
      credentials: true,
    },
    transports: ["websocket", "polling"],
    pingInterval: 25000,
    pingTimeout: 20000,
    maxHttpBufferSize: 1e6,
  });

  setSocketServer(io);

  io.use((socket, next) => {
    const auth = socket.handshake.auth as SocketAuthData;

    if (!auth.userId) {
      logger.warn({ socketId: socket.id }, "WebSocket connection rejected: missing userId");
      next(new Error("Authentication required: userId must be provided"));
      return;
    }

    socket.data.userId = auth.userId;
    next();
  });

  io.on("connection", (socket) => {
    const userId = socket.data.userId as string;

    logger.info(
      { socketId: socket.id, userId },
      "Client connected to WebSocket"
    );

    socket.join(`user:${userId}`);

    socket.on("subscribe:generation", (generationId: string) => {
      if (!generationId || typeof generationId !== "string") {
        socket.emit("error", { message: "Invalid generationId" });
        return;
      }

      socket.join(`generation:${generationId}`);

      logger.debug(
        { socketId: socket.id, userId, generationId },
        "Subscribed to generation updates"
      );

      socket.emit("subscribed", {
        room: `generation:${generationId}`,
        timestamp: new Date().toISOString(),
      });
    });

    socket.on("unsubscribe:generation", (generationId: string) => {
      if (!generationId || typeof generationId !== "string") return;

      socket.leave(`generation:${generationId}`);

      logger.debug(
        { socketId: socket.id, userId, generationId },
        "Unsubscribed from generation updates"
      );
    });

    socket.on("subscribe:deployment", (deploymentId: string) => {
      if (!deploymentId || typeof deploymentId !== "string") {
        socket.emit("error", { message: "Invalid deploymentId" });
        return;
      }

      socket.join(`deployment:${deploymentId}`);

      logger.debug(
        { socketId: socket.id, userId, deploymentId },
        "Subscribed to deployment updates"
      );

      socket.emit("subscribed", {
        room: `deployment:${deploymentId}`,
        timestamp: new Date().toISOString(),
      });
    });

    socket.on("unsubscribe:deployment", (deploymentId: string) => {
      if (!deploymentId || typeof deploymentId !== "string") return;

      socket.leave(`deployment:${deploymentId}`);

      logger.debug(
        { socketId: socket.id, userId, deploymentId },
        "Unsubscribed from deployment updates"
      );
    });

    socket.on("ping", () => {
      socket.emit("pong", { timestamp: new Date().toISOString() });
    });

    socket.on("disconnect", (reason) => {
      logger.debug(
        { socketId: socket.id, userId, reason },
        "Client disconnected from WebSocket"
      );
    });

    socket.on("error", (error) => {
      logger.error(
        { socketId: socket.id, userId, err: error },
        "WebSocket error"
      );
    });
  });

  logger.info(
    { corsOrigins, transports: ["websocket", "polling"] },
    "WebSocket server created"
  );

  return io;
}

export function emitToUser(
  io: SocketIOServer,
  userId: string,
  event: string,
  data: unknown
): void {
  io.to(`user:${userId}`).emit(event, data);
}

export function getConnectedClients(io: SocketIOServer): number {
  return io.engine.clientsCount;
}

export function getRoomSize(
  io: SocketIOServer,
  room: string
): number {
  const roomInstance = io.sockets.adapter.rooms.get(room);
  return roomInstance?.size ?? 0;
}
