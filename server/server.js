import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import mongoose from "mongoose";
import multer from "multer";
import { connectDB } from "./config/db.js";

dotenv.config();

connectDB();

const PORT = process.env.PORT || 5000;

const app = express();
app.use(multer().none());
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.send("Server is running");
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
})