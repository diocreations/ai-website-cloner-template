import { Router } from "express";
import type { Request, Response, NextFunction } from "express";
import * as settingsService from "../../../services/settings.service.js";

const router = Router();

router.get("/", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const settings = await settingsService.getSettings();
    res.json(settings);
  } catch (error) {
    next(error);
  }
});

router.put("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const updated = await settingsService.updateSettings(
      req.body,
      req.user!.id
    );
    res.json(updated);
  } catch (error) {
    next(error);
  }
});

export default router;
