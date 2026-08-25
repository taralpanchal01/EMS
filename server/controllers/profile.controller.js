// Profile
// /api/profile

import Employee from "../models/employee.js"
import asyncHandler from "../middleware/asyncHandler.js"
import { ApiError } from "../middleware/errorHandler.js"

// GET /api/profile
export const getProfile = asyncHandler(async (req, res) => {
    const session = req.session

    if (session.role === "ADMIN") {
        return res.json({
            firstName: "Admin",
            lastName: "",
            email: session.email,
            role: "ADMIN",
        })
    }

    const employee = await Employee.findOne({ userId: session.userId }).lean()
    if (!employee) throw new ApiError(404, "Employee not found")

    return res.json({ ...employee, id: employee._id.toString() })
})

// PUT /api/profile
export const updateProfile = asyncHandler(async (req, res) => {
    const session = req.session

    if (session.role === "ADMIN") {
        throw new ApiError(400, "The admin account has no employee profile to update")
    }

    const employee = await Employee.findOne({ userId: session.userId })
    if (!employee) throw new ApiError(404, "Employee not found")
    if (employee.isDeleted) throw new ApiError(403, "This employee account is inactive")

    const body = req.body ?? {}

    // Only these four are self-editable. Salary, department, role and email
    // stay under admin control.
    const update = {}
    ;["firstName", "lastName", "position", "bio"].forEach((field) => {
        if (body[field] !== undefined) update[field] = body[field]
    })

    if (update.firstName === "") throw new ApiError(400, "First name cannot be empty")
    if (update.lastName === "") throw new ApiError(400, "Last name cannot be empty")

    await Employee.findByIdAndUpdate(employee._id, update, { runValidators: true })

    return res.json({
        success: true,
        message: "Profile updated successfully",
    })
})
