// Dashboard summary for employee and admin
// GET /api/dashboard

import Attendance from "../models/attendance.js"
import LeaveApplication from "../models/LeaveApplication.js"
import Employee from "../models/employee.js"
import { DEPARTMENTS } from "../constants/department.js"
import Payslip from "../models/payslip.js"
import asyncHandler from "../middleware/asyncHandler.js"
import { ApiError } from "../middleware/errorHandler.js"

export const getDashboard = asyncHandler(async (req, res) => {
    const session = req.session

    if (session.role === "ADMIN") {
        const startOfToday = new Date()
        startOfToday.setHours(0, 0, 0, 0)
        const startOfTomorrow = new Date(startOfToday)
        startOfTomorrow.setDate(startOfTomorrow.getDate() + 1)

        const [totalEmployees, todayAttendance, pendingLeaves] = await Promise.all([
            Employee.countDocuments({ isDeleted: { $ne: true } }),
            Attendance.countDocuments({
                date: { $gte: startOfToday, $lt: startOfTomorrow },
            }),
            LeaveApplication.countDocuments({ status: "PENDING" }),
        ])

        return res.json({
            success: true,
            role: "ADMIN",
            totalEmployees,
            totalDepartments: DEPARTMENTS.length,
            todayAttendance,
            pendingLeaves,
        })
    }

    const employee = await Employee.findOne({ userId: session.userId }).lean()
    if (!employee) throw new ApiError(404, "Employee not found")

    const today = new Date()
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1)
    // $lt the 1st of next month, so the following month's first day is excluded.
    const nextMonthStart = new Date(today.getFullYear(), today.getMonth() + 1, 1)

    const [currentMonthAttendances, pendingLeaves, latestPayslip] = await Promise.all([
        Attendance.countDocuments({
            employeeId: employee._id,
            date: { $gte: monthStart, $lt: nextMonthStart },
        }),
        LeaveApplication.countDocuments({
            employeeId: employee._id,
            status: "PENDING",
        }),
        Payslip.findOne({ employeeId: employee._id }).sort({ createdAt: -1 }).lean(),
    ])

    return res.json({
        success: true,
        role: "EMPLOYEE",
        employee: { ...employee, id: employee._id.toString() },
        currentMonthAttendances,
        pendingLeaves,
        latestPayslip: latestPayslip
            ? { ...latestPayslip, id: latestPayslip._id.toString() }
            : null,
    })
})
