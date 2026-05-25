import { Router } from "express";
import { createPayslip, getPayslip, getPayslipsById } from "../controllers/payslip.controller.js";
import {protect,protectAdmin} from "../middleware/auth.js"

const paySlipsRoutes = Router();

paySlipsRoutes.get("/", protect, getPayslip);
paySlipsRoutes.get("/:id", protect, getPayslipsById);
paySlipsRoutes.post("/", protect, protectAdmin, createPayslip);


export default paySlipsRoutes;
