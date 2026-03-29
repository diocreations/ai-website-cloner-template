import { Router } from "express";
import type { Request, Response, NextFunction } from "express";
import type { TransactionStatus } from "@prisma/client";
import * as paymentService from "../../../services/payment.service.js";

const router = Router();

router.get("/stats", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const stats = await paymentService.getPaymentStats();
    res.json(stats);
  } catch (error) {
    next(error);
  }
});

router.get("/revenue", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const period = (req.query.period as string) ?? "30d";
    const data = await paymentService.getRevenueData(
      period as "7d" | "30d" | "90d" | "1y"
    );
    res.json(data);
  } catch (error) {
    next(error);
  }
});

router.get("/transactions", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await paymentService.listTransactions({
      status: req.query.status as TransactionStatus | undefined,
      page: req.query.page as string | undefined,
      limit: req.query.limit as string | undefined,
    });
    res.json(result);
  } catch (error) {
    next(error);
  }
});

export default router;
