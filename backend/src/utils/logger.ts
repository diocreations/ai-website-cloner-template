import pino from "pino";

const isProduction = process.env.NODE_ENV === "production";

export const logger = pino({
  level: process.env.LOG_LEVEL ?? "info",
  ...(isProduction
    ? {}
    : {
        transport: {
          target: "pino-pretty",
          options: {
            colorize: true,
            translateTime: "HH:MM:ss Z",
            ignore: "pid,hostname",
          },
        },
      }),
  formatters: {
    level(label: string) {
      return { level: label };
    },
  },
  base: undefined,
});

export function createRequestLogger(requestId: string) {
  return logger.child({ requestId });
}

export default logger;
