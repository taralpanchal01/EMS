import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import mongoose from "mongoose";
import multer from "multer";
import { connectDB } from "./config/db.js";
import employeeRouter from "./Routes/employee.routes.js";
import authRouter from "./Routes/auth.routes.js";
import profileRouter from "./Routes/profile.routes.js";
import attendanceRouter from "./Routes/attendance.routes.js";
import leaveRouter from "./Routes/leave.routes.js";
import paySlipsRoutes from "./Routes/paySlips.routes.js";
import dashboardRouter from "./Routes/dashBoard.routes.js";

dotenv.config();

connectDB();

const PORT = process.env.PORT || 5000;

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

app.get("/", (req, res) => {
    res.send("Server is running");
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
})