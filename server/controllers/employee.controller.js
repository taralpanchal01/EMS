// Employees
// /api/employees  (admin only)

import Employee from "../models/employee.js"
import bcrypt from "bcrypt"
import User from "../models/User.js";
import { DEPARTMENTS } from "../constants/department.js";
import asyncHandler from "../middleware/asyncHandler.js";
import { ApiError } from "../middleware/errorHandler.js";

const ROLES = ["ADMIN", "EMPLOYEE"]
const EMPLOYMENT_STATUSES = ["ACTIVE", "INACTIVE"]
const BCRYPT_ROUNDS = 10

const toAmount = (value, field) => {
    const n = Number(value)
    if (!Number.isFinite(n) || n < 0) throw new ApiError(400, `${field} must be a positive number`)
    return n
}

const serialise = (emp) => ({
    ...emp,
    id: emp._id.toString(),
    user: emp.userId ? { email: emp.userId.email, role: emp.userId.role } : null,
    _id: undefined,
})

// GET /api/employees
let getEmployee = asyncHandler(async (req, res) => {
    const { department, includeInactive } = req.query;

    // Soft-deleted staff are hidden unless explicitly asked for, so they no
    // longer show up as normal cards on the employees page.
    const where = { isDeleted: { $ne: true } }
    if (includeInactive === "true") delete where.isDeleted

    if (department) {
        if (!DEPARTMENTS.includes(department)) throw new ApiError(400, "Unknown department")
        where.department = department
    }

    const employees = await Employee.find(where)
        .sort({ createdAt: -1 })
        .populate("userId", "email role")
        .lean()

    return res.json(employees.map(serialise))
})

// POST /api/employees
let createEmployee = asyncHandler(async (req, res) => {
    const {
        firstName, lastName, email, phone, position, basicSalary,
        allowances, deductions, department, password, bio, role, joinDate,
    } = req.body

    if (!email || !firstName || !lastName || !password) {
        throw new ApiError(400, "First name, last name, email and password are required")
    }
    if (String(password).length < 8) {
        throw new ApiError(400, "Password must be at least 8 characters")
    }
    if (role && !ROLES.includes(role)) {
        throw new ApiError(400, `Role must be one of: ${ROLES.join(", ")}`)
    }
    if (department && !DEPARTMENTS.includes(department)) {
        throw new ApiError(400, "Unknown department")
    }

    const joined = joinDate ? new Date(joinDate) : new Date()
    if (Number.isNaN(joined.getTime())) throw new ApiError(400, "Join date must be a valid date")

    const hashed = await bcrypt.hash(password, BCRYPT_ROUNDS)
    const user = await User.create({
        email,
        password: hashed,
        role: role || "EMPLOYEE",
    })

    // The two writes are not atomic on a standalone MongoDB, so if the employee
    // record fails the login we just created is removed rather than left behind
    // as an account with no employee attached to it.
    try {
        const employee = await Employee.create({
            userId: user._id,
            firstName,
            lastName,
            email,
            phone,
            position,
            department: department || "Engineering",
            basicSalary: toAmount(basicSalary ?? 0, "Basic salary"),
            allowances: toAmount(allowances ?? 0, "Allowances"),
            deductions: toAmount(deductions ?? 0, "Deductions"),
            joinDate: joined,
            bio: bio || "",
        })

        return res.status(201).json({ success: true, employee })
    } catch (err) {
        await User.findByIdAndDelete(user._id).catch((cleanupErr) =>
            console.error("Failed to roll back orphaned user", user._id, cleanupErr)
        )
        throw err
    }
})

// PUT /api/employees/:id
let updateEmployee = asyncHandler(async (req, res) => {
    const { id } = req.params
    const body = req.body ?? {}

    const employee = await Employee.findById(id)
    if (!employee) throw new ApiError(404, "Employee not found")

    // Built from the keys actually sent, so a partial update cannot blank out
    // fields it never mentioned (salary in particular).
    const update = {}
    const copy = (field) => {
        if (body[field] !== undefined) update[field] = body[field]
    }

    ;["firstName", "lastName", "email", "phone", "position", "bio"].forEach(copy)

    if (body.department !== undefined) {
        if (!DEPARTMENTS.includes(body.department)) throw new ApiError(400, "Unknown department")
        update.department = body.department
    }
    if (body.employmentStatus !== undefined) {
        if (!EMPLOYMENT_STATUSES.includes(body.employmentStatus)) {
            throw new ApiError(400, `Status must be one of: ${EMPLOYMENT_STATUSES.join(", ")}`)
        }
        update.employmentStatus = body.employmentStatus
    }
    if (body.joinDate !== undefined && body.joinDate !== "") {
        const joined = new Date(body.joinDate)
        if (Number.isNaN(joined.getTime())) throw new ApiError(400, "Join date must be a valid date")
        update.joinDate = joined
    }
    if (body.basicSalary !== undefined && body.basicSalary !== "") {
        update.basicSalary = toAmount(body.basicSalary, "Basic salary")
    }
    if (body.allowances !== undefined && body.allowances !== "") {
        update.allowances = toAmount(body.allowances, "Allowances")
    }
    if (body.deductions !== undefined && body.deductions !== "") {
        update.deductions = toAmount(body.deductions, "Deductions")
    }

    await Employee.findByIdAndUpdate(id, update, { runValidators: true })

    const updateUser = {}
    if (body.email !== undefined) updateUser.email = body.email
    if (body.role) {
        if (!ROLES.includes(body.role)) throw new ApiError(400, `Role must be one of: ${ROLES.join(", ")}`)
        updateUser.role = body.role
    }
    if (body.password) {
        if (String(body.password).length < 8) {
            throw new ApiError(400, "Password must be at least 8 characters")
        }
        updateUser.password = await bcrypt.hash(body.password, BCRYPT_ROUNDS)
    }
    if (Object.keys(updateUser).length > 0) {
        await User.findByIdAndUpdate(employee.userId, updateUser, { runValidators: true })
    }

    return res.json({ success: true, message: "Employee updated successfully" })
})

// DELETE /api/employees/:id  — soft delete
let deleteEmployee = asyncHandler(async (req, res) => {
    const { id } = req.params

    const employee = await Employee.findById(id)
    if (!employee) throw new ApiError(404, "Employee not found")

    employee.isDeleted = true
    employee.employmentStatus = "INACTIVE"
    await employee.save()

    return res.json({ success: true, message: "Employee deactivated" })
})

export {
    getEmployee,
    createEmployee,
    updateEmployee,
    deleteEmployee
}
