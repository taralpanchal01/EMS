import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { connectDB } from "./config/db.js";
import employeeRouter from "./Routes/employee.routes.js";
import authRouter from "./Routes/auth.routes.js";
import profileRouter from "./Routes/profile.routes.js";
import attendanceRouter from "./Routes/attendance.routes.js";
import leaveRouter from "./Routes/leave.routes.js";
import paySlipsRoutes from "./Routes/paySlips.routes.js";
import dashboardRouter from "./Routes/dashBoard.routes.js";
import { errorHandler } from "./middleware/errorHandler.js";

import { serve } from "inngest/express";
import { inngest, functions } from "./inngest/index.js"

dotenv.config();

connectDB().catch(err => console.error("Database connection failed:", err));

const PORT = process.env.PORT || 5000;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientDistPath = path.resolve(__dirname, "../Client/dist");

const app = express();

// Behind Vercel / any proxy, so rate limiting sees the real client IP.
app.set("trust proxy", 1);

app.use(helmet({
  // The API and the SPA are served from the same origin; CSP for the built
  // client is left to the host so Vite's inlined assets are not blocked.
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false,
}));

// Locked to the known client origin instead of reflecting every origin.
// Comma-separate CLIENT_ORIGIN to allow more than one.
const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    // No origin: same-origin navigations, curl, server-to-server.
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error(`Origin not allowed by CORS: ${origin}`));
  },
  credentials: true,
}));

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

// Throttles credential guessing. Counts only failed attempts so a busy,
// legitimate user is not locked out.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: { success: false, message: "Too many attempts. Please try again in a few minutes." },
});

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 600,
  standardHeaders: "draft-7",
  legacyHeaders: false,
});

app.use("/api/", apiLimiter);
app.use("/api/auth/login", authLimiter);
app.use("/api/auth/change-password", authLimiter);

app.use("/api/employees", employeeRouter)
app.use("/api/auth", authRouter)
app.use("/api/profile", profileRouter)
app.use("/api/leaves", leaveRouter)
app.use("/api/payslips", paySlipsRoutes)
app.use("/api/dashboard", dashboardRouter)
app.use("/api/attendance", attendanceRouter)

app.use("/api/inngest", serve({ client: inngest, functions }));

app.use("/api", (req, res) => {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
});

if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));

  app.get(/^\/(?!api).*$/, (req, res) => {
    res.sendFile(path.join(clientDistPath, "index.html"));
  });
} else {
  app.get("/", (req, res) => {
    res.send("Server is running");
  });
}

// Must be last: turns a thrown/rejected handler into a real response instead of
// a hanging request.
app.use(errorHandler);

if (process.env.NODE_ENV !== "production") {
  app.listen(PORT, () => {
    console.log(`Server running on ${PORT}`);
  });
}

export default app;
