import prisma from "../db/client.js";

const DEFAULT_SETTINGS = {
  platform: {
    name: "Diocreations",
    domain: "diocreations.in",
  },
  generation: {
    maxConcurrent: 10,
    timeoutMs: 120000,
    defaultModel: "gpt-4o",
  },
  deployment: {
    provider: "vercel",
    autoDeploy: false,
  },
  branding: {
    enforceBadge: true,
    badgeText: "Made by Dio",
  },
};

export async function getSettings() {
  const settings = await prisma.settings.findUnique({
    where: { id: "default" },
  });

  if (!settings) {
    const created = await prisma.settings.create({
      data: {
        id: "default",
        data: DEFAULT_SETTINGS,
      },
    });
    return created;
  }

  return settings;
}

export async function updateSettings(
  data: Record<string, unknown>,
  updatedBy: string
) {
  const existing = await getSettings();
  const currentData =
    typeof existing.data === "object" && existing.data !== null
      ? (existing.data as Record<string, unknown>)
      : {};

  // Deep merge to preserve nested keys
  const merged: Record<string, unknown> = { ...currentData };
  for (const [key, value] of Object.entries(data)) {
    if (
      typeof value === "object" &&
      value !== null &&
      !Array.isArray(value) &&
      typeof merged[key] === "object" &&
      merged[key] !== null &&
      !Array.isArray(merged[key])
    ) {
      merged[key] = { ...(merged[key] as Record<string, unknown>), ...(value as Record<string, unknown>) };
    } else {
      merged[key] = value;
    }
  }

  const updated = await prisma.settings.update({
    where: { id: "default" },
    data: {
      data: merged as any,
      updatedBy,
    },
  });

  return updated;
}
