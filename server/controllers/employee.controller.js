import Employee from "../models/employee.js"
import bcrypt from "bcrypt"
import User from "../models/User.js";
// get Employee
// GET /api/employees

let getEmployee = async (req, res) => {
    try {
        let { department } = req.query;
        let where = {}
        if (department) {
            where.department = department
        }
        const employees = await Employee.find(where).sort({ createdAt: -1 }).populate("userId", "email role").lean()
        let result = employees.map((emp) => ({
            ...emp,
            id: emp._id.toString(),
            user: emp.userId ? { email: emp.userId.email, role: emp.userId.role } : null,
            _id: undefined,

        }))

        return res.json(result)

    } catch (error) {
        console.log("error fetching employee", error)
        res.status(500).json({
            success: false,
            message: error.message,
        })
    }
}

//  createEmploee 
// POST /api/employees

let createEmployee = async (req, res) => {
    try {
        let { firstName, lastName, email, phone, position, basicSalary, allowances, deductions, department, password, bio, role, joinDate } = req.body

        if (!email || !firstName || !lastName || !password) {
            return res.status(400).json({
                success: false,
                message: "Missing required fields",
            })
        }

        const hashed = await bcrypt.hash(password, 10)
        const user = await User.create({
            email,
            password: hashed,
            role: role || "EMPLOYEE"
        })

        const employee = await Employee.create({
            userId: user._id,
            firstName,
            lastName,
            email,
            phone,
            position,
            department: department || "Engineering",
            basicSalary: Number(basicSalary) || 0,
            allowances: Number(allowances) || 0,
            deductions: Number(deductions) || 0,
            joinDate: new Date(joinDate),
            bio: bio || ""
        })

        return res.status(201).json({
            success: true,
            employee
        })

    } catch (error) {
        console.log("error creating employee", error)
        res.status(500).json({
            success: false,
            message: error.message,
        })

    }
}

// update Employee
// PUT /api/employees/:id

let updateEmployee = async (req, res) => {
    try {
        let { id } = req.params
        let { firstName, lastName, email, phone, position, basicSalary, allowances, deductions, department, password, bio, role, employmentStatus } = req.body


        const employee = await Employee.findById(id)
        if (!employee) return res.status(404).json({
            error: "Employee not Found"
        })

        await Employee.findByIdAndUpdate(id, {
            firstName,
            lastName,
            email,
            phone,
            position,
            department: department || "Engineering",
            basicSalary: Number(basicSalary) || 0,
            allowances: Number(allowances) || 0,
            deductions: Number(deductions) || 0,
            employmentStatus: employmentStatus || "ACTIVE",
            bio: bio || ""
        })

        // update user data 

        const updateUser = { email }
        if (role) updateUser.role = role
        if (password) updateUser.password = await bcrypt.hash(password, 10)
        await User.findByIdAndUpdate(employee.userId, updateUser)

        return res.json({
            success: true,
        })

    } catch (error) {
        console.log("error creating employee", error)
        res.status(500).json({
            success: false,
            message: error.message,
        })
    }
}

// delete Employee
// DELETE /api/employees/:id

let deleteEmployee = async (req, res) => {
    try {
        let { id } = req.params

        let employee = await findById(id)
        if (!employee) return res.status(404).json({
            error: "employee not found"
        })

        employee.isDeleted = true
        employee.employmentStatus = "INACTIVE"
        await employee.save()

        return res.json({ success: true })

    } catch (error) {

    }
}

export {
    getEmployee,
    createEmployee,
    updateEmployee,
    deleteEmployee
}