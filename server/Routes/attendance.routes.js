import { Router} from "express"
import { protect } from "../middleware/auth.js"
import {
    clockInOut,
    getAttendance
} from "../controllers/attendance.controller.js"

const attendanceRouter = Router();

attendanceRouter.get("/",protect,getAttendance)
attendanceRouter.post("/",protect,clockInOut)

export default attendanceRouter;
