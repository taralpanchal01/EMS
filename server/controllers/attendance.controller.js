// Attendance clock in / clock out
// /api/attendance

import { inngest } from "../inngest/index.js"
import Attendance from "../models/attendance.js"
import Employee from "../models/employee.js"
import asyncHandler from "../middleware/asyncHandler.js"
import { ApiError } from "../middleware/errorHandler.js"
import { EVENT_EMPLOYEE_CHECK_OUT } from "../constants/events.js"
import { dayTypeForHours, isLateCheckIn } from "../constants/attendance.js"

// POST /api/attendance
export let clockInOut = asyncHandler(async (req, res) => {
    const session = req.session
    const employee = await Employee.findOne({ userId: session.userId })

    if (!employee) throw new ApiError(404, "Employee not found")
    if (employee.isDeleted || employee.employmentStatus === "INACTIVE") {
        throw new ApiError(403, "This employee account is inactive")
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const existingAttendance = await Attendance.findOne({
        employeeId: employee._id,
        date: today,
    })

    const now = new Date();

    if (!existingAttendance) {
        const attendance = await Attendance.create({
            employeeId: employee._id,
            date: today,
            checkIn: now,
            status: isLateCheckIn(now) ? "LATE" : "PRESENT",
        })

        await inngest.send({
            name: EVENT_EMPLOYEE_CHECK_OUT,
            data: {
                employeeId: employee._id.toString(),
                attendanceId: attendance._id.toString(),
            }
        })

        return res.json({
            success: true,
            type: "CHECK_IN",
            data: attendance,
        })
    }

    if (!existingAttendance.checkOut) {
        const checkInTime = new Date(existingAttendance.checkIn).getTime()
        const diffHours = (now.getTime() - checkInTime) / (1000 * 60 * 60)
        const workingHours = parseFloat(diffHours.toFixed(2))

        existingAttendance.checkOut = now
        existingAttendance.workingHours = workingHours
        existingAttendance.dayType = dayTypeForHours(workingHours)
        await existingAttendance.save()

        return res.json({
            success: true,
            type: "CHECK_OUT",
            data: existingAttendance,
        })
    }

    throw new ApiError(400, "You have already checked out for today")
})

// GET /api/attendance
export let getAttendance = asyncHandler(async (req, res) => {
    const session = req.session
    const employee = await Employee.findOne({ userId: session.userId })

    if (!employee) throw new ApiError(404, "Employee not found")

    const requested = parseInt(req.query.limit, 10)
    const limit = Number.isFinite(requested) && requested > 0 ? Math.min(requested, 365) : 30

    const history = await Attendance.find({ employeeId: employee._id })
        .sort({ date: -1 })
        .limit(limit);

    return res.json({
        success: true,
        data: history,
        employee: { isDeleted: employee.isDeleted },
    })
})
