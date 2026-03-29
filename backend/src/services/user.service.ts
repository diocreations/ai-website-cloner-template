import prisma from "../db/client.js";
import { NotFoundError } from "../utils/errors.js";
import { parsePagination, paginatedResponse } from "../utils/pagination.js";
import type { UserPlan, UserStatus, Prisma } from "@prisma/client";

interface UserFilters {
  status?: UserStatus;
  plan?: UserPlan;
  search?: string;
  page?: string;
  limit?: string;
}

export async function listUsers(filters: UserFilters) {
  const { skip, take, page, limit } = parsePagination(filters);

  const where: Prisma.UserWhereInput = {};

  if (filters.status) {
    where.status = filters.status;
  }
  if (filters.plan) {
    where.plan = filters.plan;
  }
  if (filters.search) {
    where.OR = [
      { email: { contains: filters.search, mode: "insensitive" } },
      { name: { contains: filters.search, mode: "insensitive" } },
    ];
  }

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      skip,
      take,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        email: true,
        name: true,
        avatar: true,
        plan: true,
        status: true,
        isAdmin: true,
        lastActivity: true,
        createdAt: true,
        _count: {
          select: {
            projects: true,
            generations: true,
          },
        },
      },
    }),
    prisma.user.count({ where }),
  ]);

  return paginatedResponse(users, total, page, limit);
}

export async function getUserById(id: string) {
  const user = await prisma.user.findUnique({
    where: { id },
    include: {
      projects: {
        orderBy: { createdAt: "desc" },
        take: 10,
        select: {
          id: true,
          name: true,
          status: true,
          createdAt: true,
        },
      },
      generations: {
        orderBy: { createdAt: "desc" },
        take: 10,
        select: {
          id: true,
          prompt: true,
          status: true,
          totalTokens: true,
          createdAt: true,
        },
      },
      tokenUsage: {
        orderBy: { period: "desc" },
        take: 6,
      },
      subscription: true,
      adminRole: true,
    },
  });

  if (!user) {
    throw new NotFoundError("User not found");
  }

  const { passwordHash: _, ...safeUser } = user;
  return safeUser;
}

export async function updateUser(
  id: string,
  data: { name?: string; plan?: UserPlan; status?: UserStatus; isAdmin?: boolean }
) {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) {
    throw new NotFoundError("User not found");
  }

  const updated = await prisma.user.update({
    where: { id },
    data,
    select: {
      id: true,
      email: true,
      name: true,
      plan: true,
      status: true,
      isAdmin: true,
      updatedAt: true,
    },
  });

  return updated;
}

export async function suspendUser(id: string, reason: string) {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) {
    throw new NotFoundError("User not found");
  }

  const suspended = await prisma.user.update({
    where: { id },
    data: {
      status: "SUSPENDED",
      suspendedAt: new Date(),
      suspendReason: reason,
    },
    select: {
      id: true,
      email: true,
      name: true,
      status: true,
      suspendedAt: true,
      suspendReason: true,
    },
  });

  return suspended;
}

export async function getUserStats(id: string) {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) {
    throw new NotFoundError("User not found");
  }

  const [projectCount, generationCount, totalTokens] = await Promise.all([
    prisma.project.count({ where: { userId: id } }),
    prisma.generation.count({ where: { userId: id } }),
    prisma.tokenUsage.aggregate({
      where: { userId: id },
      _sum: { tokensUsed: true },
    }),
  ]);

  return {
    userId: id,
    projects: projectCount,
    generations: generationCount,
    totalTokensUsed: totalTokens._sum.tokensUsed ?? 0,
  };
}
