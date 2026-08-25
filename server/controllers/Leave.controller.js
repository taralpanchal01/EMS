// Leave applications
// /api/leaves

import Employee from "../models/employee.js"
import LeaveApplication from "../models/LeaveApplication.js"
import { inngest } from "../inngest/index.js"
import asyncHandler from "../middleware/asyncHandler.js"
import { ApiError } from "../middleware/errorHandler.js"
import { EVENT_LEAVE_PENDING } from "../constants/events.js"

const LEAVE_STATUSES = ["APPROVED", "REJECTED", "PENDING"]

// POST /api/leaves
export let createLeave = asyncHandler(async (req, res) => {
    const session = req.session
    const employee = await Employee.findOne({ userId: session.userId })
    if (!employee) throw new ApiError(404, "Employee not found")
    if (employee.isDeleted) throw new ApiError(403, "This employee account is inactive")

    const { leaveType, startDate, endDate, reason } = req.body

    if (!leaveType || !startDate || !endDate || !reason) {
        throw new ApiError(400, "Leave type, start date, end date and reason are required")
    }

    const start = new Date(startDate)
    const end = new Date(endDate)

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
        throw new ApiError(400, "Start and end date must be valid dates")
    }

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    if (start <= today) {
        throw new ApiError(400, "Leave must start after today")
    }
    if (end < start) {
        throw new ApiError(400, "End date cannot be before the start date")
    }

    const leave = await LeaveApplication.create({
        employeeId: employee._id,
        leaveType,
        startDate: start,
        endDate: end,
        reason,
        status: "PENDING",
    })

    await inngest.send({
        name: EVENT_LEAVE_PENDING,
        data: { leaveApplicationId: leave._id.toString() },
    })

    return res.status(201).json({
        success: true,
        message: "Leave applied successfully",
        data: leave,
    })
})

// GET /api/leaves
export let getLeaves = asyncHandler(async (req, res) => {
    const session = req.session

    if (session.role === "ADMIN") {
        const status = req.query.status
        if (status && !LEAVE_STATUSES.includes(status)) {
            throw new ApiError(400, "Invalid status filter")
        }

        const where = status ? { status } : {}
        const leaves = await LeaveApplication.find(where)
            .populate("employeeId")
            .sort({ createdAt: -1 })

        const data = leaves.map((l) => {
            const obj = l.toObject()
            return {
                ...obj,
                id: obj._id.toString(),
                employee: obj.employeeId,
                employeeId: obj.employeeId ? obj.employeeId._id.toString() : null,
            }
        })
        return res.json({ success: true, data })
    }

    const employee = await Employee.findOne({ userId: session.userId }).lean()
    if (!employee) throw new ApiError(404, "Employee not found")

    const leaves = await LeaveApplication.find({ employeeId: employee._id }).sort({ createdAt: -1 })

    return res.json({
        success: true,
        data: leaves,
        employee: {
            ...employee,
            id: employee._id.toString(),
        },
    })
})

// PUT /api/leaves/:id
export let updateLeave = asyncHandler(async (req, res) => {
    // The route already requires an admin; re-checked here so the controller is
    // safe no matter how it is mounted.
    if (req.session?.role !== "ADMIN") {
        throw new ApiError(403, "Admin access required")
    }

    const { status } = req.body
    if (!LEAVE_STATUSES.includes(status)) {
        throw new ApiError(400, "Status must be APPROVED, REJECTED or PENDING")
    }

    const leave = await LeaveApplication.findByIdAndUpdate(
        req.params.id,
        { status },
        { new: true, runValidators: true }
    ).populate("employeeId")

    if (!leave) throw new ApiError(404, "Leave application not found")

    return res.json({
        success: true,
        message: "Leave updated successfully",
        data: leave,
    })
})
