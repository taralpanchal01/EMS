// Payslips
// /api/payslips

import Payslip from "../models/payslip.js";
import Employee from "../models/employee.js";
import asyncHandler from "../middleware/asyncHandler.js";
import { ApiError } from "../middleware/errorHandler.js";

const toAmount = (value, field) => {
    if (value === undefined || value === null || value === "") return 0
    const n = Number(value)
    if (!Number.isFinite(n) || n < 0) throw new ApiError(400, `${field} must be a positive number`)
    return n
}

// POST /api/payslips  (admin only)
export const createPayslip = asyncHandler(async (req, res) => {
    const { employeeId, month, year, basicSalary, allowances, deductions } = req.body;

    if (!employeeId) throw new ApiError(400, "Employee is required")

    const monthNum = Number(month)
    const yearNum = Number(year)

    if (!Number.isInteger(monthNum) || monthNum < 1 || monthNum > 12) {
        throw new ApiError(400, "Month must be between 1 and 12")
    }
    if (!Number.isInteger(yearNum) || yearNum < 2000 || yearNum > 2100) {
        throw new ApiError(400, "Year must be between 2000 and 2100")
    }

    // Checked explicitly rather than with `!basicSalary`, which would reject 0.
    if (basicSalary === undefined || basicSalary === null || basicSalary === "") {
        throw new ApiError(400, "Basic salary is required")
    }

    const employee = await Employee.findById(employeeId)
    if (!employee || employee.isDeleted) throw new ApiError(404, "Employee not found")

    const basic = toAmount(basicSalary, "Basic salary")
    const allowance = toAmount(allowances, "Allowances")
    const deduction = toAmount(deductions, "Deductions")

    // netSalary is always derived here; a client-supplied value is ignored.
    const netSalary = basic + allowance - deduction

    const existing = await Payslip.findOne({ employeeId, month: monthNum, year: yearNum })
    if (existing) {
        throw new ApiError(409, "A payslip already exists for this employee and month")
    }

    const payslip = await Payslip.create({
        employeeId,
        month: monthNum,
        year: yearNum,
        basicSalary: basic,
        allowances: allowance,
        deductions: deduction,
        netSalary,
    })

    res.status(201).json({ success: true, message: "Payslip created successfully", payslip })
})

// GET /api/payslips
export const getPayslip = asyncHandler(async (req, res) => {
    const session = req.session;

    if (session.role === "ADMIN") {
        const payslips = await Payslip.find().populate("employeeId").sort({ createdAt: -1 })
        const data = payslips.map((p) => {
            const obj = p.toObject()
            return {
                ...obj,
                id: obj._id.toString(),
                employee: obj.employeeId,
                employeeId: obj.employeeId?._id?.toString(),
            }
        })
        return res.json({ success: true, data })
    }

    const employee = await Employee.findOne({ userId: session.userId }).lean()
    if (!employee) throw new ApiError(404, "Employee not found")

    const payslips = await Payslip.find({ employeeId: employee._id }).sort({ createdAt: -1 })
    return res.json({ success: true, data: payslips })
})

// GET /api/payslips/:id
export const getPayslipsById = asyncHandler(async (req, res) => {
    const session = req.session

    const paySlip = await Payslip.findById(req.params.id).populate("employeeId").lean();
    if (!paySlip) throw new ApiError(404, "Payslip not found")

    // Anyone but an admin may only read their own payslip. A mismatch returns
    // 404 rather than 403 so the response does not confirm the id exists.
    if (session.role !== "ADMIN") {
        const ownerUserId = paySlip.employeeId?.userId?.toString()
        if (!ownerUserId || ownerUserId !== session.userId) {
            throw new ApiError(404, "Payslip not found")
        }
    }

    return res.json({
        ...paySlip,
        id: paySlip._id.toString(),
        employee: paySlip.employeeId,
    });
})
