import type { Request, Response, NextFunction } from "express";
import { Prisma } from "@prisma/client";
import { ZodError } from "zod";
import { AppError } from "../../utils/errors.js";
import logger from "../../utils/logger.js";

interface ErrorResponse {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  const requestId = req.requestId ?? "unknown";

  if (err instanceof AppError) {
    logger.warn(
      { requestId, code: err.code, statusCode: err.statusCode },
      err.message
    );
    const body: ErrorResponse = {
      error: { code: err.code, message: err.message },
    };
    res.status(err.statusCode).json(body);
    return;
  }

  if (err instanceof ZodError) {
    const details = err.flatten().fieldErrors;
    logger.warn({ requestId, details }, "Validation error");
    const body: ErrorResponse = {
      error: {
        code: "VALIDATION_ERROR",
        message: "Request validation failed",
        details,
      },
    };
    res.status(400).json(body);
    return;
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    let statusCode = 500;
    let code = "DATABASE_ERROR";
    let message = "A database error occurred";

    switch (err.code) {
      case "P2002": {
        statusCode = 409;
        code = "CONFLICT";
        const target = (err.meta?.target as string[]) ?? [];
        message = `A record with this ${target.join(", ")} already exists`;
        break;
      }
      case "P2025":
        statusCode = 404;
        code = "NOT_FOUND";
        message = "Record not found";
        break;
      case "P2003":
        statusCode = 400;
        code = "FOREIGN_KEY_VIOLATION";
        message = "Referenced record does not exist";
        break;
    }

    logger.warn({ requestId, prismaCode: err.code }, message);
    const body: ErrorResponse = { error: { code, message } };
    res.status(statusCode).json(body);
    return;
  }

  if (err instanceof Prisma.PrismaClientValidationError) {
    logger.warn({ requestId }, "Prisma validation error");
    const body: ErrorResponse = {
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid data provided",
      },
    };
    res.status(400).json(body);
    return;
  }

  logger.error({ requestId, err }, "Unhandled error");
  const body: ErrorResponse = {
    error: {
      code: "INTERNAL_ERROR",
      message:
        process.env.NODE_ENV === "production"
          ? "An unexpected error occurred"
          : err.message,
    },
  };
  res.status(500).json(body);
}
