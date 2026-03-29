import express, { Router } from "express";
import helmet from "helmet";
import cors from "cors";
import { env } from "../config/env.js";
import { requestIdMiddleware } from "./middleware/requestId.js";
import { authenticate, requireAdmin } from "./middleware/auth.js";
import { errorHandler } from "./middleware/errorHandler.js";

// Admin route imports
import dashboardRoutes from "./routes/admin/dashboard.routes.js";
import usersRoutes from "./routes/admin/users.routes.js";
import generationsRoutes from "./routes/admin/generations.routes.js";
import projectsRoutes from "./routes/admin/projects.routes.js";
import paymentsRoutes from "./routes/admin/payments.routes.js";
import analyticsRoutes from "./routes/admin/analytics.routes.js";
import settingsRoutes from "./routes/admin/settings.routes.js";
import apiKeysRoutes from "./routes/admin/apiKeys.routes.js";

// Public route imports
import authRoutes from "./routes/public/auth.routes.js";
import generateRoutes from "./routes/public/generate.routes.js";
import projectRoutes from "./routes/public/projects.routes.js";

const app = express();

// ─── Global Middleware ──────────────────────────────────
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", "data:", "https:"],
      },
    },
  })
);

app.use(
  cors({
    origin: env.CORS_ORIGINS.split(","),
    credentials: true,
  })
);

app.use(express.json({ limit: "10mb" }));
app.use(requestIdMiddleware);

// ─── Health Check ───────────────────────────────────────
app.get("/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// ─── Admin Routes ───────────────────────────────────────
const adminRouter = Router();
adminRouter.use("/dashboard", dashboardRoutes);
adminRouter.use("/users", usersRoutes);
adminRouter.use("/generations", generationsRoutes);
adminRouter.use("/projects", projectsRoutes);
adminRouter.use("/payments", paymentsRoutes);
adminRouter.use("/analytics", analyticsRoutes);
adminRouter.use("/settings", settingsRoutes);
adminRouter.use("/api-keys", apiKeysRoutes);

app.use("/api/admin", authenticate, requireAdmin, adminRouter);

// ─── Public Routes ──────────────────────────────────────
app.use("/api/auth", authRoutes);
app.use("/api/generate", authenticate, generateRoutes);
app.use("/api/projects", authenticate, projectRoutes);

// ─── Error Handler (must be last) ───────────────────────
app.use(errorHandler);

export default app;
