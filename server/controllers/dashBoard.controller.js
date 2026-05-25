

// get dashboard foe employee and admin 
// get / api /dashboard

import Attendance from "../models/attendanse.js"
import LeaveApplication from "../models/LeaveApplication.js"
import Employee from "../models/Employee.js"
import { DEPARTMENTS } from "../constants/department.js"
import Payslip from "../models/payslip.js"


export const getDashboard = async (req, res) => {
    try {

        const session = req.session
        if(session.role === "ADMIN"){
            const today = new Date()
            today.setHours(0,0,0,0)
            const [totalEmployees , totalLeaves , totalPendingLeaves] = await Promise.all([
                Employee.countDocuments({isDeleted: {$ne: true}}),
                Attendance.countDocuments({
                    date:{
                        $gte: new Date(new Date().setHours(0,0,0,0)),
                        $lte: new Date(new Date().setHours(23,59,59,999)),
                        
                    },
                }),
                 LeaveApplication.countDocuments({
                        status:"PENDING"
                    })
            ])
            return res.json({
                success:true,
                role:"ADMIN",
                totalEmployees,
                totalDepartments : DEPARTMENTS.length,
                todayAttendance,
                pendingLeaves,
            })
        } else {
            
                const employee = await Employee.findOne({userId: session.userId}).lean()
                if(!employee) return res.status(404).json({error:"Employee not found"})

                const today = new Date()
                const [currentMonthAttendances , pendingLeaves , latestPayslip] = await Promise.all([
                    Attendance.countDocuments({
                      employeeId:employee._id,
                      date:{
                        $gte : new Date(today.getFullYear(),today.getMonth(),1),
                        $lte : new Date(today.getFullYear(),today.getMonth() +1 ,1)
                      }
                    }),
                    LeaveApplication.countDocuments({
                        employeeId:employee._id,
                        status:"PENDING",

                    }),
                    Payslip.findOne({
                        employeeId:employee._id,
                        })
                        .sort({createdAt: -1})
                        .lean()
                ])

                return res.json({
                    success:true,
                    role:"EMPLOYEE",
                    employee: {...employee, id:employee._id.toString()},
                    currentMonthAttendances,
                    pendingLeaves,
                    latestPayslip: latestPayslip ? {...latestPayslip, id:latestPayslip._id.toString()}:null,
                })

            
        }
        
    } catch (error) {
        return res.status(500).json({
            success:false,
            message:error.message,
        })
    }
}
