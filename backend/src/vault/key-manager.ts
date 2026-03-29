import { PrismaClient } from "@prisma/client";
import { encrypt, decrypt } from "./encryption.js";
import { logger } from "../utils/logger.js";

/**
 * Manages encrypted API keys in the vault with health-based routing
 * and automatic rate-limit recovery.
 */
export class KeyManager {
  constructor(
    private prisma: PrismaClient,
    private encryptionKey: string
  ) {}

  /**
   * Encrypt and store a new API key for a given provider.
   * Only non-sensitive metadata is returned.
   */
  async addKey(provider: string, label: string, rawApiKey: string) {
    const { encrypted, iv, authTag } = encrypt(rawApiKey, this.encryptionKey);
    const lastFour = "..." + rawApiKey.slice(-4);

    logger.info({ provider, label, lastFour }, "Adding new API key to vault");

    return this.prisma.apiKeyVault.create({
      data: {
        provider,
        label,
        encryptedKey: encrypted,
        iv,
        authTag,
        lastFour,
      },
      select: {
        id: true,
        provider: true,
        label: true,
        lastFour: true,
        status: true,
        createdAt: true,
      },
    });
  }

  /**
   * Retrieve the best available key for a provider.
   * Keys are ranked by health score (descending) then daily usage (ascending).
   * Returns null when no active key exists.
   */
  async getKey(
    provider: string
  ): Promise<{ id: string; apiKey: string } | null> {
    const key = await this.prisma.apiKeyVault.findFirst({
      where: { provider, status: "ACTIVE" },
      orderBy: [{ healthScore: "desc" }, { requestsToday: "asc" }],
    });

    if (!key) {
      logger.warn({ provider }, "No active API key found for provider");
      return null;
    }

    const apiKey = decrypt(
      key.encryptedKey,
      key.iv,
      key.authTag,
      this.encryptionKey
    );

    return { id: key.id, apiKey };
  }

  /**
   * Permanently revoke a key so it is never selected again.
   */
  async revokeKey(id: string) {
    logger.info({ keyId: id }, "Revoking API key");
    return this.prisma.apiKeyVault.update({
      where: { id },
      data: { status: "REVOKED" },
    });
  }

  /**
   * List all keys with their health metadata (never exposes the raw secret).
   */
  async listKeys() {
    return this.prisma.apiKeyVault.findMany({
      select: {
        id: true,
        provider: true,
        label: true,
        lastFour: true,
        status: true,
        requestsToday: true,
        errorsToday: true,
        lastUsed: true,
        healthScore: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    });
  }

  /**
   * Record the result of an API call against a specific key.
   * Automatically degrades health on errors and rate-limits unhealthy keys.
   */
  async recordUsage(
    keyId: string,
    data: {
      tokens: number;
      latencyMs: number;
      success: boolean;
      error?: string;
    }
  ) {
    await this.prisma.$transaction([
      this.prisma.apiKeyUsage.create({
        data: {
          keyId,
          tokens: data.tokens,
          latencyMs: data.latencyMs,
          success: data.success,
          error: data.error,
        },
      }),
      this.prisma.apiKeyVault.update({
        where: { id: keyId },
        data: {
          requestsToday: { increment: 1 },
          lastUsed: new Date(),
          ...(data.success
            ? {}
            : {
                errorsToday: { increment: 1 },
                lastError: data.error,
                healthScore: { decrement: 10 },
              }),
        },
      }),
    ]);

    const key = await this.prisma.apiKeyVault.findUnique({
      where: { id: keyId },
    });

    if (key && key.healthScore < 20) {
      logger.warn(
        { keyId, healthScore: key.healthScore },
        "Key health critically low, marking as RATE_LIMITED"
      );
      await this.prisma.apiKeyVault.update({
        where: { id: keyId },
        data: { status: "RATE_LIMITED" },
      });
    }
  }

  /**
   * Reset daily counters for all keys and recover rate-limited ones.
   * Should be called by a daily cron job.
   */
  async resetDailyCounters() {
    logger.info("Resetting daily API key counters");

    await this.prisma.apiKeyVault.updateMany({
      data: { requestsToday: 0, errorsToday: 0 },
    });

    await this.prisma.apiKeyVault.updateMany({
      where: { status: "RATE_LIMITED" },
      data: { status: "ACTIVE", healthScore: 50 },
    });
  }
}
