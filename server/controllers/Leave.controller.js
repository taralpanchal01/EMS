// create levae 
// post api leave

import Employee from "../models/employee.js"
import LeaveApplication from "../models/LeaveApplication.js"
import { inngest } from "../inngest/index.js"

export let createLeave = async (req, res) => {
    try {
        let session = req.session
        const emploee = await Employee.findOne({ userId: session.userId })
        if (!emploee) {
            return res.status(404).json({
                success: false,
                message: "Employee not found",
            })
        }

        if (emploee.isDeleted) return res.status(400).json({
            success: false,
            message: "Employee is deleted",
        })

        const { leaveType, startDate, endDate, reason } = req.body

        if (!leaveType || !startDate || !endDate || !reason) {
            return res.status(400).json({
                success: false,
                message: "Missing required fields",
            })
        }

        const today = new Date()
        today.setHours(0, 0, 0, 0)
        if (new Date(startDate) <= today || new Date(endDate) <= today) {
            return res.status(400).json({
                success: false,
                message: "Leave start date must be greater than today",
            })

        }
        if (new Date(endDate) < new Date(startDate)) {
            return res.status(400).json({
                success: false,
                message: "Leave start date must be greater than end date",
            })

        }

        const leave = await LeaveApplication.create({
            employeeId: emploee._id,
            leaveType,
            startDate: new Date(startDate),
            endDate: new Date(endDate),
            reason,
            status: "PENDING",
        })

        await inngest.send({
            name: "leave/pending",
            data: {
                leaveApplicationId: leave._id,
            }
        })

        return res.json({
            success: true,
            message: "Leave applied successfully",
            data: leave
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Internal server error",
        })
    }
}

// get leaves 
export let getLeaves = async (req, res) => {
    try {
        const session = req.session
        const isAdmin = session.role === "ADMIN"

        if (isAdmin) {
            const status = req.query.status
            const where = status ? { status } : {}
            const leaves = await LeaveApplication.find(where).populate("employeeId").sort({ createdAt: -1 })
            const data = leaves.map((l) => {
                const obj = l.toObject()
                return {
                    ...obj,
                    id: obj._id.toString(),
                    employee: obj.employeeId,
                    employeeId: obj.employeeId ? obj.employeeId._id.toString() : null,
                }
            })
            return res.json({
                success: true,
                data
            })
        }
        else {
            const employee = await Employee.findOne({ userId: session.userId }).lean()
            if (!employee) return res.status(404).json({ error: "Employee not found" })

            const leaves = await LeaveApplication.find(
                {
                    employeeId: employee._id
                }
            ).sort({ createdAt: -1 })

            return res.json({
                success: true,
                data: leaves,
                employee: {
                    ...employee,
                    id: employee._id.toString(),
                }
            })
        }
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        })
    }
}

// update leave 

export let updateLeave = async (req, res) => {
    try {

        const { status } = req.body
        if (!["APPROVED", "REJECTED", "PENDING"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid status",
            })
        }

        const leave = await LeaveApplication.findByIdAndUpdate(
            req.params.id,
            { status },
            { returnDocument: "after" }
        ).populate("employeeId")

        return res.json({
            success: true,
            message: "Leave updated successfully",
            data: leave
        })

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        })
    }
}
