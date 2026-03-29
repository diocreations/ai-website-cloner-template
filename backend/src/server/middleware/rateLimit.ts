import type { Request, Response, NextFunction } from "express";
import type Redis from "ioredis";

interface RateLimitOptions {
  redis: Redis;
  windowMs: number;
  max: number;
  keyPrefix?: string;
  keyGenerator?: (req: Request) => string;
}

export function rateLimiter(options: RateLimitOptions) {
  const {
    redis,
    windowMs,
    max,
    keyPrefix = "rl:",
    keyGenerator = (req: Request) => req.ip ?? "unknown",
  } = options;

  const windowSeconds = Math.ceil(windowMs / 1000);

  return async function rateLimitMiddleware(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    const identifier = keyGenerator(req);
    const key = `${keyPrefix}${identifier}`;
    const now = Date.now();
    const windowStart = now - windowMs;

    try {
      const pipeline = redis.pipeline();

      // Remove entries outside the current window
      pipeline.zremrangebyscore(key, 0, windowStart);
      // Add the current request timestamp
      pipeline.zadd(key, now, `${now}:${Math.random()}`);
      // Count entries in the current window
      pipeline.zcard(key);
      // Set expiry on the key
      pipeline.expire(key, windowSeconds);

      const results = await pipeline.exec();

      const count = results?.[2]?.[1] as number;

      res.setHeader("X-RateLimit-Limit", max);
      res.setHeader("X-RateLimit-Remaining", Math.max(0, max - count));
      res.setHeader(
        "X-RateLimit-Reset",
        Math.ceil((now + windowMs) / 1000).toString()
      );

      if (count > max) {
        res.status(429).json({
          error: {
            code: "RATE_LIMITED",
            message: "Too many requests, please try again later",
          },
        });
        return;
      }

      next();
    } catch (error) {
      // If Redis fails, allow the request through (fail open)
      next();
    }
  };
}
