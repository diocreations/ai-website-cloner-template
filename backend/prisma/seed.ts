import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const SALT_ROUNDS = 12;

async function main() {
  console.log("Seeding database...");

  // ─── Admin User ─────────────────────────────────────────
  const adminPasswordHash = await bcrypt.hash("admin123", SALT_ROUNDS);

  const admin = await prisma.user.upsert({
    where: { email: "admin@diocreations.in" },
    update: {},
    create: {
      email: "admin@diocreations.in",
      name: "Dio Admin",
      passwordHash: adminPasswordHash,
      isAdmin: true,
      plan: "ENTERPRISE",
      status: "ACTIVE",
    },
  });

  console.log(`  Admin user: ${admin.email} (${admin.id})`);

  // ─── Admin Role ─────────────────────────────────────────
  await prisma.adminRole.upsert({
    where: { userId: admin.id },
    update: {},
    create: {
      userId: admin.id,
      level: "SUPER_ADMIN",
    },
  });

  console.log("  Admin role: SUPER_ADMIN");

  // ─── Default Settings ──────────────────────────────────
  await prisma.settings.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      data: {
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
      },
    },
  });

  console.log("  Default settings created");

  // ─── Sample Users ──────────────────────────────────────
  const samplePasswordHash = await bcrypt.hash("password123", SALT_ROUNDS);

  const user1 = await prisma.user.upsert({
    where: { email: "priya@example.com" },
    update: {},
    create: {
      email: "priya@example.com",
      name: "Priya Sharma",
      passwordHash: samplePasswordHash,
      plan: "PRO",
      status: "ACTIVE",
    },
  });

  const user2 = await prisma.user.upsert({
    where: { email: "rahul@example.com" },
    update: {},
    create: {
      email: "rahul@example.com",
      name: "Rahul Patel",
      passwordHash: samplePasswordHash,
      plan: "FREE",
      status: "ACTIVE",
    },
  });

  const user3 = await prisma.user.upsert({
    where: { email: "anita@example.com" },
    update: {},
    create: {
      email: "anita@example.com",
      name: "Anita Desai",
      passwordHash: samplePasswordHash,
      plan: "ENTERPRISE",
      status: "ACTIVE",
    },
  });

  console.log(`  Sample users: ${user1.email}, ${user2.email}, ${user3.email}`);

  // ─── Sample Projects ───────────────────────────────────
  const project1 = await prisma.project.create({
    data: {
      userId: user1.id,
      name: "Priya's Bakery Website",
      status: "LIVE",
      liveUrl: "https://priyas-bakery.diocreations.in",
    },
  });

  const project2 = await prisma.project.create({
    data: {
      userId: user1.id,
      name: "Sharma Consulting",
      status: "DRAFT",
    },
  });

  const project3 = await prisma.project.create({
    data: {
      userId: user2.id,
      name: "Patel Electronics Store",
      status: "GENERATING",
    },
  });

  const project4 = await prisma.project.create({
    data: {
      userId: user3.id,
      name: "Desai Law Firm",
      status: "LIVE",
      liveUrl: "https://desai-law.diocreations.in",
    },
  });

  console.log(
    `  Sample projects: ${project1.name}, ${project2.name}, ${project3.name}, ${project4.name}`
  );

  // ─── Sample Transactions ───────────────────────────────
  const now = new Date();

  await prisma.transaction.createMany({
    data: [
      {
        userId: user1.id,
        plan: "PRO",
        amount: 29.99,
        currency: "USD",
        status: "SUCCESSFUL",
        createdAt: new Date(now.getTime() - 25 * 24 * 60 * 60 * 1000),
      },
      {
        userId: user3.id,
        plan: "ENTERPRISE",
        amount: 99.99,
        currency: "USD",
        status: "SUCCESSFUL",
        createdAt: new Date(now.getTime() - 15 * 24 * 60 * 60 * 1000),
      },
      {
        userId: user2.id,
        plan: "PRO",
        amount: 29.99,
        currency: "USD",
        status: "DECLINED",
        createdAt: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000),
      },
      {
        userId: user1.id,
        plan: "PRO",
        amount: 29.99,
        currency: "USD",
        status: "SUCCESSFUL",
        createdAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
      },
      {
        userId: user3.id,
        plan: "ENTERPRISE",
        amount: 99.99,
        currency: "USD",
        status: "SUCCESSFUL",
        createdAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000),
      },
    ],
  });

  console.log("  Sample transactions created");

  // ─── Sample Subscriptions ──────────────────────────────
  await prisma.subscription.upsert({
    where: { userId: user1.id },
    update: {},
    create: {
      userId: user1.id,
      plan: "PRO",
      status: "ACTIVE",
      amount: 29.99,
      currency: "USD",
      currentPeriodStart: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
      currentPeriodEnd: new Date(now.getTime() + 28 * 24 * 60 * 60 * 1000),
    },
  });

  await prisma.subscription.upsert({
    where: { userId: user3.id },
    update: {},
    create: {
      userId: user3.id,
      plan: "ENTERPRISE",
      status: "ACTIVE",
      amount: 99.99,
      currency: "USD",
      currentPeriodStart: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000),
      currentPeriodEnd: new Date(now.getTime() + 29 * 24 * 60 * 60 * 1000),
    },
  });

  console.log("  Sample subscriptions created");

  console.log("\nSeed completed successfully!");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
