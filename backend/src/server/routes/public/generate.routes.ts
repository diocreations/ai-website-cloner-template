import { Router } from "express";
import type { Request, Response, NextFunction } from "express";
import * as generationService from "../../../services/generation.service.js";

const router = Router();

router.post("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const generation = await generationService.createGeneration(
      req.user!.id,
      req.body.prompt
    );
    res.status(201).json({
      generationId: generation.id,
      status: "queued",
      steps: generation.steps,
    });
  } catch (error) {
    next(error);
  }
});

router.get("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const generation = await generationService.getGenerationById(
      req.params.id as string
    );

    // Ensure users can only access their own generations (admins can access all)
    if (generation.userId !== req.user!.id && !req.user!.isAdmin) {
      res.status(403).json({
        error: { code: "FORBIDDEN", message: "Access denied" },
      });
      return;
    }

    res.json(generation);
  } catch (error) {
    next(error);
  }
});

export default router;
