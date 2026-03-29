import prisma from "../db/client.js";
import { NotFoundError, ValidationError } from "../utils/errors.js";
import { parsePagination, paginatedResponse } from "../utils/pagination.js";
import { AGENT_NAMES } from "../config/constants.js";
import type { GenerationStatus, Prisma } from "@prisma/client";

interface GenerationFilters {
  status?: GenerationStatus;
  userId?: string;
  page?: string;
  limit?: string;
}

export async function listGenerations(filters: GenerationFilters) {
  const { skip, take, page, limit } = parsePagination(filters);

  const where: Prisma.GenerationWhereInput = {};

  if (filters.status) {
    where.status = filters.status;
  }
  if (filters.userId) {
    where.userId = filters.userId;
  }

  const [generations, total] = await Promise.all([
    prisma.generation.findMany({
      where,
      skip,
      take,
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: { id: true, email: true, name: true },
        },
        steps: {
          orderBy: { createdAt: "asc" },
          select: {
            id: true,
            agent: true,
            status: true,
            duration: true,
            tokensUsed: true,
            provider: true,
            model: true,
          },
        },
      },
    }),
    prisma.generation.count({ where }),
  ]);

  return paginatedResponse(generations, total, page, limit);
}

export async function getGenerationById(id: string) {
  const generation = await prisma.generation.findUnique({
    where: { id },
    include: {
      user: {
        select: { id: true, email: true, name: true },
      },
      steps: {
        orderBy: { createdAt: "asc" },
      },
      project: {
        select: { id: true, name: true, status: true },
      },
    },
  });

  if (!generation) {
    throw new NotFoundError("Generation not found");
  }

  return generation;
}

export async function getGenerationHealth() {
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const [statusCounts, avgDuration, totalToday, failedToday, providerHealth] =
    await Promise.all([
      prisma.generation.groupBy({
        by: ["status"],
        where: { createdAt: { gte: todayStart } },
        _count: { id: true },
      }),
      prisma.generation.aggregate({
        where: {
          status: "COMPLETED",
          createdAt: { gte: todayStart },
          duration: { not: null },
        },
        _avg: { duration: true },
      }),
      prisma.generation.count({
        where: { createdAt: { gte: todayStart } },
      }),
      prisma.generation.count({
        where: {
          status: "FAILED",
          createdAt: { gte: todayStart },
        },
      }),
      prisma.apiKeyVault.findMany({
        select: {
          provider: true,
          status: true,
          healthScore: true,
          requestsToday: true,
          errorsToday: true,
          lastUsed: true,
        },
        orderBy: { provider: "asc" },
      }),
    ]);

  const statusMap: Record<string, number> = {};
  for (const entry of statusCounts) {
    statusMap[entry.status] = entry._count.id;
  }

  const successRate =
    totalToday > 0
      ? Math.round(((totalToday - failedToday) / totalToday) * 100)
      : 100;

  return {
    running: statusMap["RUNNING"] ?? 0,
    queued: statusMap["QUEUED"] ?? 0,
    completed: statusMap["COMPLETED"] ?? 0,
    failed: statusMap["FAILED"] ?? 0,
    cancelled: statusMap["CANCELLED"] ?? 0,
    total: totalToday,
    avgDuration: Math.round(avgDuration._avg.duration ?? 0),
    successRate,
    providerHealth,
  };
}

export async function cancelGeneration(id: string) {
  const generation = await prisma.generation.findUnique({ where: { id } });
  if (!generation) {
    throw new NotFoundError("Generation not found");
  }

  if (generation.status === "COMPLETED" || generation.status === "CANCELLED") {
    throw new ValidationError(
      `Cannot cancel a generation with status ${generation.status}`
    );
  }

  const cancelled = await prisma.generation.update({
    where: { id },
    data: {
      status: "CANCELLED",
      cancelledAt: new Date(),
    },
    select: {
      id: true,
      status: true,
      cancelledAt: true,
    },
  });

  return cancelled;
}

export async function createGeneration(userId: string, prompt: string) {
  if (!prompt || prompt.trim().length === 0) {
    throw new ValidationError("Prompt is required");
  }

  const generation = await prisma.generation.create({
    data: {
      userId,
      prompt: prompt.trim(),
      status: "QUEUED",
      steps: {
        create: AGENT_NAMES.map((agent, index) => ({
          agent,
          status: "PENDING",
        })),
      },
    },
    include: {
      steps: {
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          agent: true,
          status: true,
        },
      },
    },
  });

  return generation;
}
