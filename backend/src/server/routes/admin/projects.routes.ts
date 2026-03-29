import { Router } from "express";
import type { Request, Response, NextFunction } from "express";
import type { ProjectStatus } from "@prisma/client";
import * as projectService from "../../../services/project.service.js";
import * as deploymentService from "../../../services/deployment.service.js";
import { param } from "../../../utils/request.js";

const router = Router();

router.get("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await projectService.listProjects({
      status: req.query.status as ProjectStatus | undefined,
      userId: req.query.userId as string | undefined,
      search: req.query.search as string | undefined,
      page: req.query.page as string | undefined,
      limit: req.query.limit as string | undefined,
    });
    res.json(result);
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const project = await projectService.createProject(req.body);
    res.status(201).json(project);
  } catch (error) {
    next(error);
  }
});

router.put("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const updated = await projectService.updateProject(param(req.params.id), req.body);
    res.json(updated);
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await projectService.deleteProject(param(req.params.id));
    res.json(result);
  } catch (error) {
    next(error);
  }
});

router.post(
  "/:id/deploy",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const deployment = await deploymentService.createDeployment(
        param(req.params.id),
        (req as any).user?.id ?? "system"
      );
      res.status(202).json(deployment);
    } catch (error) {
      next(error);
    }
  }
);

export default router;
