import prisma from "../db/client.js";
import { NotFoundError } from "../utils/errors.js";
import { parsePagination, paginatedResponse } from "../utils/pagination.js";
import type { ProjectStatus, Prisma } from "@prisma/client";

interface ProjectFilters {
  status?: ProjectStatus;
  userId?: string;
  search?: string;
  page?: string;
  limit?: string;
}

export async function listProjects(filters: ProjectFilters) {
  const { skip, take, page, limit } = parsePagination(filters);

  const where: Prisma.ProjectWhereInput = {};

  if (filters.status) {
    where.status = filters.status;
  }
  if (filters.userId) {
    where.userId = filters.userId;
  }
  if (filters.search) {
    where.name = { contains: filters.search, mode: "insensitive" };
  }

  const [projects, total] = await Promise.all([
    prisma.project.findMany({
      where,
      skip,
      take,
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: { id: true, email: true, name: true },
        },
        _count: {
          select: {
            pages: true,
            deployments: true,
            domains: true,
          },
        },
      },
    }),
    prisma.project.count({ where }),
  ]);

  return paginatedResponse(projects, total, page, limit);
}

export async function getProjectById(id: string) {
  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      user: {
        select: { id: true, email: true, name: true },
      },
      pages: {
        orderBy: { order: "asc" },
        include: {
          sections: {
            orderBy: { order: "asc" },
          },
        },
      },
      deployments: {
        orderBy: { createdAt: "desc" },
        take: 10,
      },
      domains: true,
    },
  });

  if (!project) {
    throw new NotFoundError("Project not found");
  }

  return project;
}

export async function createProject(data: {
  userId: string;
  name: string;
  generationId?: string;
}) {
  const project = await prisma.project.create({
    data: {
      userId: data.userId,
      name: data.name,
      generationId: data.generationId ?? undefined,
    },
    include: {
      user: {
        select: { id: true, email: true, name: true },
      },
    },
  });

  return project;
}

export async function updateProject(
  id: string,
  data: { name?: string; status?: ProjectStatus }
) {
  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) {
    throw new NotFoundError("Project not found");
  }

  const updated = await prisma.project.update({
    where: { id },
    data,
    include: {
      user: {
        select: { id: true, email: true, name: true },
      },
    },
  });

  return updated;
}

export async function deleteProject(id: string) {
  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) {
    throw new NotFoundError("Project not found");
  }

  await prisma.project.delete({ where: { id } });

  return { id, deleted: true };
}
