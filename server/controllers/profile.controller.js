
// get profile 
// get /api / profile

import Employee from "../models/employee.js"

export const getProfile = async (req, res) => {
    try {
        let session = req.session

        if (session.role === "ADMIN") {
            return res.json({
                firstName: "Admin",
                lastName: "",
                email: session.email
            })
        }

        let employee = await Employee.findOne({ userId: session.userId })
        if (!employee) return res.status(404).json({ error: "Employee not found" })

        return res.json(employee)

    } catch (error) {
        console.log("error fetching profile", error)
        res.status(500).json({ error: "Internal server error" })
    }
}

// update profile 
// put /api / profile

export const updateProfile = async (req, res) => {
    try {
        let session = req.session
        let employee = await Employee.findOne({ userId: session.userId })
        if (!employee) return res.status(404).json({ error: "Employee not found" })

        if (employee.isDeleted) return res.status(400).json({ error: "employee not found" })

        await Employee.findByIdAndUpdate(employee._id, {
            firstName: req.body.firstName || employee.firstName,
            lastName: req.body.lastName || employee.lastName,
            position: req.body.position || employee.position,
            bio: req.body.bio !== undefined ? req.body.bio : employee.bio
        })

        return res.json({
            success: true,
            message: "profile updated successfully"
        })

    } catch (error) {
        console.log("error updating profile", error)
        res.status(500).json({ error: "Internal server error" })
    }
}