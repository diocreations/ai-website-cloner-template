import prisma from "../db/client.js";
import { parsePagination, paginatedResponse } from "../utils/pagination.js";
import type { TransactionStatus, Prisma } from "@prisma/client";

export async function getPaymentStats() {
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

  const [
    activeSubscriptions,
    mrrAggregate,
    cancelledLast30d,
    totalSubsEver,
    currentPeriodRevenue,
    previousPeriodRevenue,
  ] = await Promise.all([
    prisma.subscription.count({
      where: { status: "ACTIVE" },
    }),
    prisma.subscription.aggregate({
      where: { status: "ACTIVE" },
      _sum: { amount: true },
    }),
    prisma.subscription.count({
      where: {
        status: "CANCELLED",
        cancelledAt: { gte: thirtyDaysAgo },
      },
    }),
    prisma.subscription.count(),
    prisma.transaction.aggregate({
      where: {
        status: "SUCCESSFUL",
        createdAt: { gte: thirtyDaysAgo },
      },
      _sum: { amount: true },
    }),
    prisma.transaction.aggregate({
      where: {
        status: "SUCCESSFUL",
        createdAt: { gte: sixtyDaysAgo, lt: thirtyDaysAgo },
      },
      _sum: { amount: true },
    }),
  ]);

  const mrr = Number(mrrAggregate._sum.amount ?? 0);
  const churnRate =
    totalSubsEver > 0
      ? Math.round((cancelledLast30d / totalSubsEver) * 100 * 10) / 10
      : 0;

  const currentRevenue = Number(currentPeriodRevenue._sum.amount ?? 0);
  const previousRevenue = Number(previousPeriodRevenue._sum.amount ?? 0);
  const revenueChange =
    previousRevenue > 0
      ? Math.round(
          ((currentRevenue - previousRevenue) / previousRevenue) * 100 * 10
        ) / 10
      : 0;

  return {
    mrr,
    activeSubscriptions,
    churnRate,
    revenueChange,
    currentPeriodRevenue: currentRevenue,
    previousPeriodRevenue: previousRevenue,
  };
}

export async function getRevenueData(
  period: "7d" | "30d" | "90d" | "1y"
) {
  const now = new Date();
  const periodMs: Record<string, number> = {
    "7d": 7 * 24 * 60 * 60 * 1000,
    "30d": 30 * 24 * 60 * 60 * 1000,
    "90d": 90 * 24 * 60 * 60 * 1000,
    "1y": 365 * 24 * 60 * 60 * 1000,
  };

  const since = new Date(now.getTime() - (periodMs[period] ?? periodMs["30d"]));

  const transactions = await prisma.transaction.findMany({
    where: {
      status: "SUCCESSFUL",
      createdAt: { gte: since },
    },
    select: {
      amount: true,
      createdAt: true,
    },
    orderBy: { createdAt: "asc" },
  });

  const grouped: Record<string, number> = {};
  for (const tx of transactions) {
    const dateKey = tx.createdAt.toISOString().split("T")[0];
    grouped[dateKey] = (grouped[dateKey] ?? 0) + Number(tx.amount);
  }

  const data = Object.entries(grouped).map(([date, revenue]) => ({
    date,
    revenue,
  }));

  return data;
}

interface TransactionFilters {
  status?: TransactionStatus;
  page?: string;
  limit?: string;
}

export async function listTransactions(filters: TransactionFilters) {
  const { skip, take, page, limit } = parsePagination(filters);

  const where: Prisma.TransactionWhereInput = {};

  if (filters.status) {
    where.status = filters.status;
  }

  const [transactions, total] = await Promise.all([
    prisma.transaction.findMany({
      where,
      skip,
      take,
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: { id: true, email: true, name: true },
        },
      },
    }),
    prisma.transaction.count({ where }),
  ]);

  return paginatedResponse(transactions, total, page, limit);
}
