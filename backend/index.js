import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { connectDb } from "./config/db.js";
import authRoutes from "./routes/auth.routes.js";
import agentRoutes from "./routes/agent.routes.js";
import chatRoutes from "./routes/chat.routes.js";
import integrationRoutes from "./routes/integration.routes.js";
import uploadRoutes from "./routes/upload.routes.js";
import { errorHandler } from "./middleware/errorHandler.js";

const app = express();
const port = Number(process.env.PORT) || 8000;
const clientUrl = process.env.CLIENT_URL || "http://localhost:3000";

app.use(helmet());
app.use(cors({ origin: clientUrl, credentials: true }));
app.use(express.json({ limit: "256kb" }));
app.use(cookieParser());

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use(
  "/api",
  rateLimit({
    windowMs: 60 * 1000,
    limit: 300,
    standardHeaders: "draft-8",
    legacyHeaders: false,
  })
);

app.use("/api/auth", authRoutes);
if (process.env.MONGODB_URI) {
  app.use("/api/agent", agentRoutes);
} else {
  app.use("/api/agent", (req, res) => {
    res.status(503).json({
      message: "Agent endpoints require MongoDB and are disabled.",
    });
  });
}
app.use("/api/chat", chatRoutes);
app.use("/api/integrations", integrationRoutes);
app.use("/api/upload", uploadRoutes);

app.use(errorHandler);

try {
  if (process.env.MONGODB_URI) {
    await connectDb();
  } else {
    console.log("MongoDB is not configured; agent endpoints are disabled");
  }
  app.listen(port, () => {
    console.log(`Automate AI backend running on http://localhost:${port}`);
  });
} catch (error) {
  console.error("Server stopped:", error.message);
  process.exit(1);
}
