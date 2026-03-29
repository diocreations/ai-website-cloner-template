import { Router } from "express";
import type { Request, Response, NextFunction } from "express";
import * as authService from "../../../services/auth.service.js";
import { authenticate } from "../../middleware/auth.js";
import prisma from "../../../db/client.js";

const router = Router();

router.post(
  "/register",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email, password, name } = req.body;
      const result = await authService.register(email, password, name);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }
);

router.post(
  "/login",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email, password } = req.body;
      const result = await authService.login(email, password);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }
);

router.post(
  "/refresh",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { refreshToken } = req.body;
      const tokens = await authService.refreshToken(refreshToken);
      res.json(tokens);
    } catch (error) {
      next(error);
    }
  }
);

router.get(
  "/me",
  authenticate,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = await prisma.user.findUnique({
        where: { id: req.user!.id },
        select: {
          id: true,
          email: true,
          name: true,
          avatar: true,
          plan: true,
          status: true,
          isAdmin: true,
          createdAt: true,
        },
      });

      if (!user) {
        res.status(404).json({ error: { code: "NOT_FOUND", message: "User not found" } });
        return;
      }

      res.json({ user });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
