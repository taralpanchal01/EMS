import { Plus, X } from "lucide-react"
import { useState } from "react"
import { toast } from "react-hot-toast"
import api from "../../api/axios"

const idOf = (emp) => emp?.id || emp?._id || ""
const now = new Date()

const GeneratePayslips = ({ employees = [], onSuccess }) => {
    const [isOpen, setIsOpen] = useState(false)
    const [loading, setLoading] = useState(false)

    // Form states
    const [employeeId, setEmployeeId] = useState("")
    const [month, setMonth] = useState(now.getMonth() + 1)
    const [year, setYear] = useState(now.getFullYear())
    const [basicSalary, setBasicSalary] = useState("")
    const [allowances, setAllowances] = useState(0)
    const [deductions, setDeductions] = useState(0)

    const applyEmployee = (emp) => {
        setEmployeeId(idOf(emp))
        setBasicSalary(emp?.basicSalary ?? 0)
        setAllowances(emp?.allowances ?? 0)
        setDeductions(emp?.deductions ?? 0)
    }

    // Seeded when the modal opens rather than from an effect, so it no longer
    // discards the admin's selection whenever the employees array re-renders.
    const openModal = () => {
        if (employees.length > 0) applyEmployee(employees[0])
        setIsOpen(true)
    }

    const handleEmployeeChange = (e) => {
        const empId = e.target.value
        const emp = employees.find((x) => idOf(x) === empId)
        if (emp) applyEmployee(emp)
        else setEmployeeId(empId)
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (loading) return
        setLoading(true)
        const data = Object.fromEntries(new FormData(e.currentTarget).entries())

        try{
            // netSalary is derived server-side; sending it is unnecessary.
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
            onClick={openModal}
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

export default GeneratePayslips