import { Router } from "express";
import type { Request, Response, NextFunction } from "express";
import prisma from "../../../db/client.js";

const router = Router();

router.get("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const [
      totalUsers,
      totalProjects,
      totalGenerations,
      monthlyRevenue,
      recentGenerations,
      recentDeployments,
      dailyStats,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.project.count(),
      prisma.generation.count(),
      prisma.transaction.aggregate({
        where: {
          status: "SUCCESSFUL",
          createdAt: { gte: thirtyDaysAgo },
        },
        _sum: { amount: true },
      }),
      prisma.generation.findMany({
        orderBy: { createdAt: "desc" },
        take: 10,
        include: {
          user: { select: { id: true, email: true, name: true } },
        },
      }),
      prisma.deployment.findMany({
        orderBy: { createdAt: "desc" },
        take: 10,
        include: {
          project: { select: { id: true, name: true } },
        },
      }),
      prisma.generation.groupBy({
        by: ["status"],
        where: { createdAt: { gte: thirtyDaysAgo } },
        _count: { id: true },
      }),
    ]);

    // Build chart data: last 30 days grouped by date
    const generationsByDate = await prisma.generation.findMany({
      where: { createdAt: { gte: thirtyDaysAgo } },
      select: { createdAt: true, status: true },
      orderBy: { createdAt: "asc" },
    });

    const chartData: Record<string, { date: string; generations: number; completed: number }> = {};
    for (const gen of generationsByDate) {
      const dateKey = gen.createdAt.toISOString().split("T")[0];
      if (!chartData[dateKey]) {
        chartData[dateKey] = { date: dateKey, generations: 0, completed: 0 };
      }
      chartData[dateKey].generations++;
      if (gen.status === "COMPLETED") {
        chartData[dateKey].completed++;
      }
    }

    res.json({
      stats: {
        totalUsers,
        totalProjects,
        totalGenerations,
        monthlyRevenue: Number(monthlyRevenue._sum.amount ?? 0),
      },
      recentGenerations,
      recentDeployments,
      chartData: Object.values(chartData),
      statusBreakdown: dailyStats.map((s: { status: string; _count: { id: number } }) => ({
        status: s.status,
        count: s._count.id,
      })),
    });
  } catch (error) {
    next(error);
  }
});

export default router;
