import { Router } from "express";
import type { Request, Response, NextFunction } from "express";
import * as projectService from "../../../services/project.service.js";
import type { ProjectStatus } from "@prisma/client";

const router = Router();

/**
 * GET /api/projects — List the authenticated user's projects
 */
router.get("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await projectService.listProjects({
      userId: req.user!.id,
      status: req.query.status as ProjectStatus | undefined,
      search: req.query.search as string | undefined,
      page: req.query.page as string | undefined,
      limit: req.query.limit as string | undefined,
    });
    res.json(result);
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/projects/:id — Get a single project (must belong to the user)
 */
router.get("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const project = await projectService.getProjectById(req.params.id as string);

    if (project.userId !== req.user!.id && !req.user!.isAdmin) {
      res.status(403).json({
        error: { code: "FORBIDDEN", message: "Access denied" },
      });
      return;
    }

    res.json(project);
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/projects — Create a new project
 */
router.post("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const project = await projectService.createProject({
      userId: req.user!.id,
      name: req.body.name,
      generationId: req.body.generationId,
    });
    res.status(201).json(project);
  } catch (error) {
    next(error);
  }
});

/**
 * PUT /api/projects/:id — Update a project (must belong to the user)
 */
router.put("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const existing = await projectService.getProjectById(req.params.id as string);

    if (existing.userId !== req.user!.id && !req.user!.isAdmin) {
      res.status(403).json({
        error: { code: "FORBIDDEN", message: "Access denied" },
      });
      return;
    }

    const updated = await projectService.updateProject(req.params.id as string, {
      name: req.body.name,
      status: req.body.status,
    });
    res.json(updated);
  } catch (error) {
    next(error);
  }
});

/**
 * DELETE /api/projects/:id — Delete a project (must belong to the user)
 */
router.delete("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const existing = await projectService.getProjectById(req.params.id as string);

    if (existing.userId !== req.user!.id && !req.user!.isAdmin) {
      res.status(403).json({
        error: { code: "FORBIDDEN", message: "Access denied" },
      });
      return;
    }

    const result = await projectService.deleteProject(req.params.id as string);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

export default router;
