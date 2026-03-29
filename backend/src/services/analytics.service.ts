import prisma from "../db/client.js";

export async function getFunnelData() {
  const [totalUsers, signedUp, firstGeneration, deployed, paid] =
    await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { status: "ACTIVE" } }),
      prisma.user.count({
        where: {
          generations: { some: {} },
        },
      }),
      prisma.user.count({
        where: {
          projects: {
            some: {
              deployments: { some: { status: "LIVE" } },
            },
          },
        },
      }),
      prisma.user.count({
        where: {
          subscription: { status: "ACTIVE" },
        },
      }),
    ]);

  return {
    totalUsers,
    activeUsers: signedUp,
    usersWithGenerations: firstGeneration,
    usersWithDeployments: deployed,
    paidUsers: paid,
  };
}

export async function getRetentionData(period: string) {
  const monthsBack = period === "90d" ? 3 : period === "1y" ? 12 : 6;
  const since = new Date();
  since.setMonth(since.getMonth() - monthsBack);
  since.setDate(1);
  since.setHours(0, 0, 0, 0);

  const users = await prisma.user.findMany({
    where: { createdAt: { gte: since } },
    select: {
      id: true,
      createdAt: true,
      lastActivity: true,
    },
  });

  const cohorts: Record<
    string,
    { total: number; retained: Record<number, number> }
  > = {};

  for (const user of users) {
    const cohortKey = `${user.createdAt.getFullYear()}-${String(user.createdAt.getMonth() + 1).padStart(2, "0")}`;

    if (!cohorts[cohortKey]) {
      cohorts[cohortKey] = { total: 0, retained: {} };
    }
    cohorts[cohortKey].total++;

    const signupMonth =
      user.createdAt.getFullYear() * 12 + user.createdAt.getMonth();
    const activityMonth =
      user.lastActivity.getFullYear() * 12 + user.lastActivity.getMonth();
    const monthsActive = activityMonth - signupMonth;

    for (let m = 0; m <= monthsActive; m++) {
      cohorts[cohortKey].retained[m] =
        (cohorts[cohortKey].retained[m] ?? 0) + 1;
    }
  }

  return Object.entries(cohorts).map(([monthKey, data]) => ({
    month: monthKey,
    cohortSize: data.total,
    retentionRates: Object.entries(data.retained)
      .sort(([a], [b]) => Number(a) - Number(b))
      .map(([, count]) => Math.round((count / data.total) * 100)),
  }));
}

export async function getTopTemplates() {
  const results = await prisma.generation.groupBy({
    by: ["prompt"],
    _count: { id: true },
    orderBy: { _count: { id: "desc" } },
    take: 20,
  });

  // Extract business type keywords from prompts as a proxy for "template"
  const templateCounts: Record<string, number> = {};

  for (const entry of results) {
    // Simple heuristic: take first few significant words from prompt
    const words = entry.prompt
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, "")
      .split(/\s+/)
      .filter((w: string) => w.length > 3)
      .slice(0, 3)
      .join(" ");

    const key = words || "other";
    templateCounts[key] = (templateCounts[key] ?? 0) + entry._count.id;
  }

  return Object.entries(templateCounts)
    .map(([keyword, count]) => ({ keyword, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);
}

export async function getTopPrompts() {
  const results = await prisma.generation.groupBy({
    by: ["prompt"],
    _count: { id: true },
    orderBy: { _count: { id: "desc" } },
    take: 20,
  });

  return results.map((entry: { prompt: string; _count: { id: number } }) => ({
    prompt: entry.prompt,
    count: entry._count.id,
  }));
}
