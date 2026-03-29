import prisma from "../db/client.js";
import { NotFoundError } from "../utils/errors.js";
import type { DeploymentStatus } from "@prisma/client";

export async function createDeployment(
  projectId: string,
  triggeredBy: string
) {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
  });
  if (!project) {
    throw new NotFoundError("Project not found");
  }

  const deployment = await prisma.deployment.create({
    data: {
      projectId,
      triggeredBy,
      status: "QUEUED",
    },
    include: {
      project: {
        select: { id: true, name: true, status: true },
      },
    },
  });

  return deployment;
}

export async function updateDeploymentStatus(
  id: string,
  status: DeploymentStatus,
  data?: { deployUrl?: string; buildLogs?: string; completedAt?: Date }
) {
  const deployment = await prisma.deployment.findUnique({ where: { id } });
  if (!deployment) {
    throw new NotFoundError("Deployment not found");
  }

  const updated = await prisma.deployment.update({
    where: { id },
    data: {
      status,
      deployUrl: data?.deployUrl,
      buildLogs: data?.buildLogs,
      completedAt: data?.completedAt,
    },
  });

  return updated;
}

export async function getDeploymentsByProject(projectId: string) {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
  });
  if (!project) {
    throw new NotFoundError("Project not found");
  }

  const deployments = await prisma.deployment.findMany({
    where: { projectId },
    orderBy: { createdAt: "desc" },
  });

  return deployments;
}
