// create payslip 
// post api/payslip 

import Payslip from "../models/payslip.js";
import Employee from "../models/employee.js";
export const createPayslip = async (req, res) => {
    try {
        let { employeeId, month, year, basicSalary, allowances, deductions, netSalary } = req.body;

        if (!employeeId || !month || !year || !basicSalary || !netSalary) {
            return res.status(400).json({ message: "All fields are required" })
        }

        const netSalaryy = Number(basicSalary) + Number(allowances || 0) - Number(deductions || 0);

        let payslip = await Payslip.create({
            employeeId,
            month: Number(month),
            year: Number(year),
            basicSalary: Number(basicSalary),
            allowances: Number(allowances || 0),
            deductions: Number(deductions || 0),
            netSalary: netSalaryy
        })

        res.status(201).json({ message: "Payslip created successfully", payslip })
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: "Internal Server Error" })
    }
}

export const getPayslip = async (req, res) => {
    let session = req.session;
    let isAdmin = session.role === "ADMIN";

    if (isAdmin) {
        const payslips = await Payslip.find().populate("employeeId").sort({ createdAt: -1 })
        const data = payslips.map((p) => {
            const obj = p.toObject()
            return {
                ...obj,
                id: obj._id.toString(),
                employee: obj.employeeId,
                employeeId: obj.employeeId?._id?.toString()
            } 
        })
        return res.json({ data })
    }

    else{
        const employee = await Employee.findOne({userId : req.session.userId}).lean()

        if(!employee){
            return res.status(404).json({message:"Employee not found"})
        }

        const payslips = await Payslip.find({employeeId : employee._id}).sort({createdAt : -1})
        return res.json({ data : payslips })
    }
}


export const getPayslipsById = async (req, res) => {
    try{

        const paySlip = await Payslip.findById(req.params.id).populate("employeeId").lean();

        if(!paySlip){
            return res.status(404).json({message:"Payslip not found"})
        }

        const result = {
            ...paySlip,
            id : paySlip._id.toString(),
            employee: paySlip.employeeId,
        };
        return res.json(result);

    }catch(error){
        console.log(error);
        return res.status(500).json({message:"Internal Server Error"})
    }

}


