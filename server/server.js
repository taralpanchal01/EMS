import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import multer from "multer";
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

import { serve } from "inngest/express";
import { inngest, functions } from "./inngest/index.js"

dotenv.config();

connectDB().catch(err => console.log(err));

const PORT = process.env.PORT || 5000;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientDistPath = path.resolve(__dirname, "../Client/dist");

const app = express();
app.use(multer().none());
app.use(cors());
app.use(express.json());

app.use("/api/employees",employeeRouter)
app.use("/api/auth",authRouter)
app.use("/api/profile",profileRouter)
app.use("/api/leaves",leaveRouter)
app.use("/api/payslips",paySlipsRoutes)
app.use("/api/dashboard",dashboardRouter)
app.use("/api/attendance",attendanceRouter)

app.use("/api/inngest", serve({ client: inngest, functions }));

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

if (process.env.NODE_ENV !== "production") {
  app.listen(PORT, () => {
    console.log(`Server running on ${PORT}`);
  });
}

export default app;