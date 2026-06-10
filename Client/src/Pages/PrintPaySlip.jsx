import { useEffect, useState } from "react"
import { useParams, useNavigate } from "react-router-dom"
import api from "../api/axios"
import { format } from "date-fns"
import { Printer, ArrowLeft } from "lucide-react"
import { toast } from "react-hot-toast"

const PrintPaySlip = () => {
    const { id } = useParams()
    const navigate = useNavigate()
    const [payslip, setPayslip] = useState(null)

    useEffect(() => {
        const fetchPayslip = async () => {
            try {
                const res = await api.get(`/payslips/${id}`)
                setPayslip(res.data)
            } catch (error) {
                toast.error("Failed to load payslip details")
                console.error(error)
            }
        }
        fetchPayslip()
    }, [id])

    if (!payslip) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="text-center">
                    <h2 className="text-xl font-semibold text-slate-800">Payslip not found</h2>
                    <button onClick={() => navigate(-1)} className="mt-4 text-indigo-600 hover:underline cursor-pointer">
                        Go back
                    </button>
                </div>
            </div>
        )
    }

    const { employee, month, year, basicSalary, allowances, deductions, netSalary } = payslip
    
    const periodDate = new Date(year, month - 1)
    const formattedPeriod = isNaN(periodDate.getTime()) 
        ? `${month}/${year}` 
        : format(periodDate, "MMMM yyyy")

    const handlePrint = () => {
        window.print()
    }

    return (
        <div className="min-h-screen bg-slate-50 py-8 px-4 print:bg-white print:py-0 print:px-0">
            {/* Action Bar - Hidden during print */}
            <div className="max-w-3xl mx-auto mb-6 flex justify-between items-center print:hidden">
                <button 
                    onClick={() => navigate(-1)} 
                    className="flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
                >
                    <ArrowLeft className="w-4 h-4" /> Back
                </button>
                <button 
                    onClick={handlePrint} 
                    className="btn-primary flex items-center gap-2 shadow-lg cursor-pointer"
                >
                    <Printer className="w-4 h-4" /> Print Payslip
                </button>
            </div>

            {/* Payslip A4 Paper Container */}
            <div className="max-w-3xl mx-auto bg-white border border-slate-200 shadow-sm rounded-xl p-10 print:border-none print:shadow-none print:p-0 print:m-0 print:rounded-none">
                
                {/* Header */}
                <div className="flex justify-between items-start border-b border-slate-200 pb-8 mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Quick EMS</h1>
                        <p className="text-slate-500 mt-1">123 Business Avenue, Tech Park</p>
                        <p className="text-slate-500">Cityville, State 12345</p>
                    </div>
                    <div className="text-right">
                        <h2 className="text-2xl font-bold text-indigo-600 uppercase tracking-widest mb-1">Payslip</h2>
                        <p className="text-slate-700 font-medium">Period: {formattedPeriod}</p>
                    </div>
                </div>

                {/* Employee Details */}
                <div className="grid grid-cols-2 gap-8 mb-8">
                    <div>
                        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Employee Details</h3>
                        <div className="space-y-2 text-sm">
                            <div className="flex justify-between border-b border-slate-50 pb-1">
                                <span className="text-slate-500">Name:</span>
                                <span className="font-semibold text-slate-900">{employee?.firstName} {employee?.lastName}</span>
                            </div>
                            <div className="flex justify-between border-b border-slate-50 pb-1">
                                <span className="text-slate-500">Employee ID:</span>
                                <span className="font-semibold text-slate-900">{employee?._id?.substring(0, 8).toUpperCase() || 'N/A'}</span>
                            </div>
                            <div className="flex justify-between border-b border-slate-50 pb-1">
                                <span className="text-slate-500">Department:</span>
                                <span className="font-semibold text-slate-900">{employee?.department || 'N/A'}</span>
                            </div>
                            <div className="flex justify-between border-b border-slate-50 pb-1">
                                <span className="text-slate-500">Position:</span>
                                <span className="font-semibold text-slate-900">{employee?.position || 'N/A'}</span>
                            </div>
                        </div>
                    </div>
                    <div>
                        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Payment Details</h3>
                        <div className="space-y-2 text-sm">
                            <div className="flex justify-between border-b border-slate-50 pb-1">
                                <span className="text-slate-500">Pay Date:</span>
                                <span className="font-semibold text-slate-900">{format(new Date(), "MMM dd, yyyy")}</span>
                            </div>
                            <div className="flex justify-between border-b border-slate-50 pb-1">
                                <span className="text-slate-500">Payment Mode:</span>
                                <span className="font-semibold text-slate-900">Bank Transfer</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Salary Breakdown Table */}
                <div className="border border-slate-200 rounded-lg overflow-hidden mb-8">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 border-b border-slate-200">
                            <tr>
                                <th className="px-6 py-3 font-semibold text-slate-700">Earnings</th>
                                <th className="px-6 py-3 font-semibold text-slate-700 text-right border-r border-slate-200">Amount</th>
                                <th className="px-6 py-3 font-semibold text-slate-700">Deductions</th>
                                <th className="px-6 py-3 font-semibold text-slate-700 text-right">Amount</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            <tr>
                                <td className="px-6 py-4 text-slate-600">Basic Salary</td>
                                <td className="px-6 py-4 text-slate-900 font-medium text-right border-r border-slate-200">${basicSalary?.toLocaleString() || 0}</td>
                                <td className="px-6 py-4 text-slate-600">Tax / Deductions</td>
                                <td className="px-6 py-4 text-slate-900 font-medium text-right">${deductions?.toLocaleString() || 0}</td>
                            </tr>
                            <tr>
                                <td className="px-6 py-4 text-slate-600">Allowances</td>
                                <td className="px-6 py-4 text-slate-900 font-medium text-right border-r border-slate-200">${allowances?.toLocaleString() || 0}</td>
                                <td className="px-6 py-4 text-slate-600"></td>
                                <td className="px-6 py-4 text-slate-900 font-medium text-right"></td>
                            </tr>
                            {/* Empty padding rows for structural height */}
                            <tr>
                                <td className="px-6 py-6 border-r border-slate-200" colSpan="2"></td>
                                <td className="px-6 py-6" colSpan="2"></td>
                            </tr>
                        </tbody>
                        <tfoot className="bg-slate-50 border-t border-slate-200">
                            <tr>
                                <td className="px-6 py-4 font-semibold text-slate-700">Total Earnings</td>
                                <td className="px-6 py-4 font-bold text-slate-900 text-right border-r border-slate-200">${(basicSalary + allowances)?.toLocaleString() || 0}</td>
                                <td className="px-6 py-4 font-semibold text-slate-700">Total Deductions</td>
                                <td className="px-6 py-4 font-bold text-slate-900 text-right">${deductions?.toLocaleString() || 0}</td>
                            </tr>
                        </tfoot>
                    </table>
                </div>

                {/* Net Salary Summary */}
                <div className="flex justify-end mb-12">
                    <div className="bg-indigo-50 rounded-lg px-8 py-4 border border-indigo-100">
                        <p className="text-sm font-semibold text-indigo-600 uppercase tracking-wider mb-1">Net Salary Payable</p>
                        <p className="text-3xl font-bold text-indigo-900">${netSalary?.toLocaleString() || 0}</p>
                    </div>
                </div>

                {/* Footer Notes & Signature */}
                <div className="flex justify-between items-end text-sm text-slate-500 pt-8 border-t border-slate-200">
                    <div>
                        <p className="mb-1 font-medium text-slate-700">Note:</p>
                        <p>This is a computer-generated document and does not require a signature.</p>
                    </div>
                    <div className="text-center">
                        <div className="border-b border-slate-300 w-48 mb-2"></div>
                        <p>Authorized Signatory</p>
                    </div>
                </div>

            </div>
        </div>
    )
}

export default PrintPaySlip