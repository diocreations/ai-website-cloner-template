import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  PORT: z.coerce.number().default(4000),
  DATABASE_URL: z.string().url(),
  REDIS_URL: z.string().default("redis://localhost:6379"),

  JWT_SECRET: z.string().min(32),
  JWT_EXPIRES_IN: z.string().default("7d"),
  JWT_REFRESH_SECRET: z.string().min(32).optional(),
  JWT_REFRESH_EXPIRES_IN: z.string().default("30d"),

  CORS_ORIGINS: z.string().default("http://localhost:3000"),

  ENCRYPTION_KEY: z
    .string()
    .min(64, "ENCRYPTION_KEY must be a 32-byte hex string (64 chars)")
    .optional()
    .default("0000000000000000000000000000000000000000000000000000000000000000"),

  STRIPE_SECRET_KEY: z.string().optional(),
  STRIPE_WEBHOOK_SECRET: z.string().optional(),

  LOG_LEVEL: z.string().default("info"),
});

function loadEnv() {
  const parsed = envSchema.safeParse(process.env);

  if (!parsed.success) {
    const formatted = parsed.error.flatten().fieldErrors;
    const messages = Object.entries(formatted)
      .map(([key, errs]) => `  ${key}: ${errs?.join(", ")}`)
      .join("\n");
    throw new Error(`Environment validation failed:\n${messages}`);
  }

  return parsed.data;
}

export const env = loadEnv();

export type Env = z.infer<typeof envSchema>;
