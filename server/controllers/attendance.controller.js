// clock in out for emolyee 
// post api /api/attendance
import { inngest } from "../inngest/index.js"
import Attendance from "../models/attendanse.js"
import Employee from "../models/employee.js"

export let clockInOut = async (req, res) => {
    try {
        let session = req.session
        let employee = await Employee.findOne({ userId: session.userId })
        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee not found",
            })
        }

        if (employee.isDeleted) {
            return res.status(404).json({
                success: false,
                message: "Employee is not active",
            })
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const existingAttendance = await Attendance.findOne({
            employeeId: employee._id,
            date: today,
        })

        const now = new Date();
        now.setHours(0, 0, 0, 0);

        if (!existingAttendance) {
            const isLate = now.getTime() >= 9 && now.getMinutes() > 0;
            const attendace = await Attendance.create({
                employeeId: employee._id,
                date: today,
                checkin: now,
                status: isLate ? "LATE" : "PRESENT",
            })

            await inngest.send({
                name:"employee/check-out",
                data:{
                    employeeId:employee._id,
                    attendanceId:attendace._id,
                    
                }
            })

            return res.json({
                success: true,
                type: "CHECK_IN",
                data: attendance
            })
        }
        else if (!existingAttendance.checkout) {
            const checkInTime = new Date(existingAttendance.checkin).getTime()
            const diffms = now.getTime() - checkInTime
            const diffHours = Math.floor(diffms / (1000 * 60 * 60))

            existingAttendance.checkout = now

            // compute working hours 

            const workinghours = parseFloat(diffHours.toFixed(2))
            let dayType = "Half Day "
            if (workinghours >= 8) dayType = "Full Day"

            // check lateness based on checkout time 

            else if (workinghours < 6) {
                dayType = "Three quarter"
            }
            else if (workinghours >= 4) dayType = "Half Day"
            else dayType = "Absent"

            existingAttendance.workinghours = workinghours
            existingAttendance.dayType = dayType
            await existingAttendance.save()

            return res.json({
                success: true,
                type: "CHECK_OUT",
                data: existingAttendance,
            })

        }

        else {
            return res.status(400).json({
                success: true,
                type: "CHECK_OUT",
                data: existingAttendance,
            })
        }



    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message,
        })

    }

}

// get attendace for employee 
// get api /api/attendance

export let getAttendance = async (req, res) => {
    try {
        let session = req.session
        let employee = await Employee.findOne({ userId: session.userId })

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee not found",
            })
        }

        const limit = parseInt(req.query.limit) || 30;
        const history = await Attendance.find({
            employeeId: employee._id,
        }).sort({ date: -1 }).limit(limit);

        return res.json({
            success: true,
            data: history,
            employee:{isDeleted:employee.isDeleted}
        })

    }
    catch (err) {
        res.status(500).json({
            success: false,
            message: err.message,
        })
    }


}
