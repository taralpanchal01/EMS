import { Router } from "express";
import {protect}  from "../middleware/auth.js";
import { getDashboard } from "../controllers/dashBoard.controller.js";


const dashboardRouter = Router();

dashboardRouter.get("/", protect, getDashboard);

export default dashboardRouter;