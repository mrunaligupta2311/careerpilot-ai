import express, { type Express } from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import { prisma } from "./config/database.js";
import authRoutes from "./routes/auth.routes.js";
import resumeRoutes from "./routes/resume.routes.js";
import jobRoutes from "./routes/job.routes.js";
import subscriptionRoutes from "./routes/subscription.routes.js";
import razorpayWebhookRoutes from "./routes/razorpay-webhook.routes.js";

export const app: Express = express();

// Trust the single reverse proxy in front of the Render service.
app.set("trust proxy", 1);

app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173",
  credentials: true,
}));
app.use("/api/v1/webhooks/razorpay", express.raw({ type: "application/json" }));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use("/api", rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: "draft-7",
  legacyHeaders: false,
}));

app.get("/api/v1/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "CareerPilot AI API is running",
    timestamp: new Date().toISOString(),
  });
});


app.get("/api/v1/health/db", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).json({
      success: true,
      database: "connected",
      provider: "Neon PostgreSQL",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Database health check failed:", error);
    res.status(503).json({
      success: false,
      database: "disconnected",
    });
  }
});

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/resumes", resumeRoutes);

app.use("/api/v1/jobs", jobRoutes);
app.use("/api/v1/subscriptions", subscriptionRoutes);
app.use("/api/v1/webhooks/razorpay", razorpayWebhookRoutes);

// Handle unknown API routes.
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: "Requested API endpoint was not found.",
  });
});

// Centralized error handler.
app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error("Unhandled API error:", error);

  res.status(500).json({
    success: false,
    message: "An unexpected server error occurred. Please try again.",
  });
});
