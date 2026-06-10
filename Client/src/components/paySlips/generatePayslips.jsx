import { Plus, X } from "lucide-react"
import { useState, useEffect } from "react"
import { toast } from "react-hot-toast"
import api from "../../api/axios"

const generatePayslips = ({ employees = [], onSuccess }) => {
    const [isOpen, setIsOpen] = useState(false)
    const [loading, setLoading] = useState(false)

    // Form states
    const [employeeId, setEmployeeId] = useState("")
    const [month, setMonth] = useState(1)
    const [year, setYear] = useState(2026)
    const [basicSalary, setBasicSalary] = useState("")
    const [allowances, setAllowances] = useState(0)
    const [deductions, setDeductions] = useState(0)

    // Auto-fill basic salary and details when employee is selected or component loads
    useEffect(() => {
        if (employees && employees.length > 0) {
            const defaultEmp = employees[0]
            setEmployeeId(defaultEmp.id || defaultEmp._id)
            setBasicSalary(defaultEmp.basicSalary || 0)
            setAllowances(defaultEmp.allowances || 0)
            setDeductions(defaultEmp.deductions || 0)
        }
    }, [isOpen, employees])

    const handleEmployeeChange = (e) => {
        const empId = e.target.value
        setEmployeeId(empId)
        const emp = employees.find(x => (x.id || x._id) === empId)
        if (emp) {
            setBasicSalary(emp.basicSalary || 0)
            setAllowances(emp.allowances || 0)
            setDeductions(emp.deductions || 0)
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        const formData = new FormData(e.currentTarget)
        const data = Object.fromEntries(formData.entries())
        
        // Calculate netSalary
        const basic = parseFloat(basicSalary) || 0
        const allow = parseFloat(allowances) || 0
        const deduct = parseFloat(deductions) || 0
        data.netSalary = basic + allow - deduct
        
        console.log("Form Data:", data)
        try{
            await api.post("/payslips",data)
            setIsOpen(false)
            toast.success("Payslip generated successfully!")
            if(onSuccess) onSuccess() 
        }
        catch(err){
            toast.error(err.response?.data?.message || "Failed to generate payslip")
        }
        finally{
            setLoading(false)
        }
    }

    if (!isOpen) return (
        <button
            onClick={() => setIsOpen(true)}
            className="btn-primary flex items-center gap-2 cursor-pointer"
        >
            <Plus className="w-4 h-4" />
            Generate PaySlip
        </button>
    )

    return (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in">
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-lg p-6 relative animate-slide-up border border-slate-200/50 dark:border-slate-700/50">
                
                {/* Close Button */}
                <button 
                    onClick={() => setIsOpen(false)} 
                    className="absolute top-4 right-4 p-1.5 rounded-full text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
                >
                    <X className="w-5 h-5" />
                </button>

                {/* Header */}
                <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50 mb-6">
                    Generate Monthly Payslip
                </h2>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                    
                    {/* Employee select */}
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                            Employee
                        </label>
                        <select 
                            value={employeeId} 
                            onChange={handleEmployeeChange}
                            name="employeeId"
                            required
                        >
                            {employees.map((emp) => (
                                <option key={emp.id || emp._id} value={emp.id || emp._id}>
                                    {emp.firstName} {emp.lastName} ({emp.position})
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Month and Year row */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                                Month
                            </label>
                            <select 
                                value={month} 
                                onChange={(e) => setMonth(e.target.value)}
                                name="month"
                                required
                            >
                                {[...Array(12)].map((_, i) => (
                                    <option key={i + 1} value={i + 1}>
                                        {i + 1}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                                Year
                            </label>
                            <input 
                                type="number" 
                                value={year} 
                                onChange={(e) => setYear(e.target.value)}
                                name="year"
                                min="2000" 
                                max="2100"
                                required
                            />
                        </div>
                    </div>

                    {/* Basic Salary */}
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                            Basic Salary
                        </label>
                        <input 
                            type="number" 
                            value={basicSalary} 
                            onChange={(e) => setBasicSalary(e.target.value)}
                            name="basicSalary"
                            placeholder="e.g. 5000"
                            required
                        />
                    </div>

                    {/* Allowances and Deductions row */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                                Allowances
                            </label>
                            <input 
                                type="number" 
                                value={allowances} 
                                onChange={(e) => setAllowances(e.target.value)}
                                name="allowances"
                                min="0"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                                Deductions
                            </label>
                            <input 
                                type="number" 
                                value={deductions} 
                                onChange={(e) => setDeductions(e.target.value)}
                                name="deductions"
                                min="0"
                                required
                            />
                        </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex justify-end gap-3 pt-4">
                        <button 
                            type="button" 
                            onClick={() => setIsOpen(false)} 
                            className="btn-secondary cursor-pointer"
                        >
                            Cancel
                        </button>
                        <button 
                            type="submit" 
                            disabled={loading}
                            className="btn-primary cursor-pointer disabled:opacity-50"
                        >
                            {loading ? "Generating..." : "Generate"}
                        </button>
                    </div>

                </form>
            </div>
        </div>
    )
}

export default generatePayslips