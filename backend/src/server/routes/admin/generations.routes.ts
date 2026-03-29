import { Router } from "express";
import type { Request, Response, NextFunction } from "express";
import type { GenerationStatus } from "@prisma/client";
import * as generationService from "../../../services/generation.service.js";
import { param } from "../../../utils/request.js";

const router = Router();

router.get("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await generationService.listGenerations({
      status: req.query.status as GenerationStatus | undefined,
      userId: req.query.userId as string | undefined,
      page: req.query.page as string | undefined,
      limit: req.query.limit as string | undefined,
    });
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// IMPORTANT: /health must come BEFORE /:id
router.get(
  "/health",
  async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const health = await generationService.getGenerationHealth();
      res.json(health);
    } catch (error) {
      next(error);
    }
  }
);

router.get("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const generation = await generationService.getGenerationById(param(req.params.id));
    res.json(generation);
  } catch (error) {
    next(error);
  }
});

router.post(
  "/:id/cancel",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const cancelled = await generationService.cancelGeneration(param(req.params.id));
      res.json(cancelled);
    } catch (error) {
      next(error);
    }
  }
);

export default router;
