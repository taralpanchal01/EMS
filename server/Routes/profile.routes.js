import { Router } from "express";
import { protect } from "../middleware/auth";
import {
    getProfile,
    updateProfile
} from "../controllers/profile.controller";

const profileRouter = Router();

profileRouter.get("/", protect, getProfile);
profileRouter.put("/", protect, updateProfile);

export default profileRouter;