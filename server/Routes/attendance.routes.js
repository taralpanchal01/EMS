import { Router} from "express"
import { protect } from "../middleware/auth"
import {
    clockInOut,
    getAttendance
} from "../controllers/attendance.controller"

const attendanceRouter = Router();

attendanceRouter.get("/",protect,getAttendance)
attendanceRouter.post("/",protect,clockInOut)

export default attendanceRouter;
