import { Router } from "express";
import type { Request, Response, NextFunction } from "express";
import prisma from "../../../db/client.js";
import { encrypt } from "../../../vault/encryption.js";
import { env } from "../../../config/env.js";
import { NotFoundError, ValidationError } from "../../../utils/errors.js";
import { param } from "../../../utils/request.js";

const router = Router();

router.get("/", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const keys = await prisma.apiKeyVault.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        provider: true,
        label: true,
        lastFour: true,
        status: true,
        requestsToday: true,
        errorsToday: true,
        healthScore: true,
        lastUsed: true,
        lastError: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    res.json(keys);
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { provider, label, apiKey } = req.body;

    if (!provider || !label || !apiKey) {
      throw new ValidationError("provider, label, and apiKey are required");
    }

    const { encrypted, iv, authTag } = encrypt(apiKey, env.ENCRYPTION_KEY);
    const lastFour = `...${(apiKey as string).slice(-4)}`;

    const key = await prisma.apiKeyVault.create({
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

    res.status(201).json(key);
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = param(req.params.id);
    const key = await prisma.apiKeyVault.findUnique({
      where: { id },
    });
    if (!key) {
      throw new NotFoundError("API key not found");
    }

    await prisma.apiKeyVault.update({
      where: { id },
      data: { status: "REVOKED" },
    });

    res.json({ id, status: "REVOKED" });
  } catch (error) {
    next(error);
  }
});

export default router;
