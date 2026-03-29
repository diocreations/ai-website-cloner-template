import { Router } from "express";
import type { Request, Response, NextFunction } from "express";
import * as analyticsService from "../../../services/analytics.service.js";

const router = Router();

router.get(
  "/funnel",
  async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await analyticsService.getFunnelData();
      res.json(data);
    } catch (error) {
      next(error);
    }
  }
);

router.get(
  "/retention",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const period = (req.query.period as string) ?? "6m";
      const data = await analyticsService.getRetentionData(period);
      res.json(data);
    } catch (error) {
      next(error);
    }
  }
);

router.get(
  "/templates",
  async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await analyticsService.getTopTemplates();
      res.json(data);
    } catch (error) {
      next(error);
    }
  }
);

router.get(
  "/prompts",
  async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await analyticsService.getTopPrompts();
      res.json(data);
    } catch (error) {
      next(error);
    }
  }
);

export default router;
