import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { env } from "../config/env.js";
import prisma from "../db/client.js";
import {
  UnauthorizedError,
  ConflictError,
  ValidationError,
} from "../utils/errors.js";
import type { User } from "@prisma/client";

interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

interface AuthResponse extends TokenPair {
  user: {
    id: string;
    email: string;
    name: string;
    plan: string;
    isAdmin: boolean;
  };
}

const SALT_ROUNDS = 12;

export async function register(
  email: string,
  password: string,
  name: string
): Promise<AuthResponse> {
  if (!email || !password || !name) {
    throw new ValidationError("Email, password, and name are required");
  }

  if (password.length < 8) {
    throw new ValidationError("Password must be at least 8 characters");
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new ConflictError("A user with this email already exists");
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  const user = await prisma.user.create({
    data: {
      email,
      name,
      passwordHash,
    },
  });

  const tokens = generateTokens(user);

  return {
    ...tokens,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      plan: user.plan,
      isAdmin: user.isAdmin,
    },
  };
}

export async function login(
  email: string,
  password: string
): Promise<AuthResponse> {
  if (!email || !password) {
    throw new ValidationError("Email and password are required");
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw new UnauthorizedError("Invalid email or password");
  }

  if (user.status === "SUSPENDED") {
    throw new UnauthorizedError(
      "Account suspended: " + (user.suspendReason ?? "Contact support")
    );
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    throw new UnauthorizedError("Invalid email or password");
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { lastActivity: new Date() },
  });

  const tokens = generateTokens(user);

  return {
    ...tokens,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      plan: user.plan,
      isAdmin: user.isAdmin,
    },
  };
}

export async function refreshToken(token: string): Promise<TokenPair> {
  if (!token) {
    throw new ValidationError("Refresh token is required");
  }

  const refreshSecret = env.JWT_REFRESH_SECRET ?? env.JWT_SECRET;

  let decoded: { userId: string };
  try {
    decoded = jwt.verify(token, refreshSecret) as { userId: string };
  } catch {
    throw new UnauthorizedError("Invalid or expired refresh token");
  }

  const user = await prisma.user.findUnique({
    where: { id: decoded.userId },
  });

  if (!user) {
    throw new UnauthorizedError("User not found");
  }

  if (user.status !== "ACTIVE") {
    throw new UnauthorizedError("Account is not active");
  }

  return generateTokens(user);
}

export function generateTokens(user: Pick<User, "id" | "email" | "isAdmin">): TokenPair {
  const accessToken = jwt.sign(
    { userId: user.id, email: user.email, isAdmin: user.isAdmin },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"] }
  );

  const refreshSecret = env.JWT_REFRESH_SECRET ?? env.JWT_SECRET;

  const refreshToken = jwt.sign(
    { userId: user.id },
    refreshSecret,
    { expiresIn: env.JWT_REFRESH_EXPIRES_IN as jwt.SignOptions["expiresIn"] }
  );

  return { accessToken, refreshToken };
}
