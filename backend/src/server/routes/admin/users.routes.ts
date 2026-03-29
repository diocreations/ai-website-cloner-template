import { Router } from "express";
import type { Request, Response, NextFunction } from "express";
import type { UserStatus, UserPlan } from "@prisma/client";
import * as userService from "../../../services/user.service.js";
import { param } from "../../../utils/request.js";

const router = Router();

router.get("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await userService.listUsers({
      status: req.query.status as UserStatus | undefined,
      plan: req.query.plan as UserPlan | undefined,
      search: req.query.search as string | undefined,
      page: req.query.page as string | undefined,
      limit: req.query.limit as string | undefined,
    });
    res.json(result);
  } catch (error) {
    next(error);
  }
});

router.get("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = param(req.params.id);
    const user = await userService.getUserById(id);
    const stats = await userService.getUserStats(id);
    res.json({ ...user, stats });
  } catch (error) {
    next(error);
  }
});

router.put("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const updated = await userService.updateUser(param(req.params.id), req.body);
    res.json(updated);
  } catch (error) {
    next(error);
  }
});

router.post(
  "/:id/suspend",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const suspended = await userService.suspendUser(
        param(req.params.id),
        req.body.reason ?? "Suspended by admin"
      );
      res.json(suspended);
    } catch (error) {
      next(error);
    }
  }
);

export default router;
