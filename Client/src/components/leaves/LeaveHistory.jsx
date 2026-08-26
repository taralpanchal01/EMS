import { Check, Loader2, X } from "lucide-react"
import { useState } from "react"
import {format} from "date-fns"
import {toast} from "react-hot-toast"
import api from "../../api/axios"
const LeaveHistory = ({ isAdmin, leaves = [], onUpdate }) => {
    const [Processing,setProcessing] = useState(null)

    let handleStatusUpdate = async(id,status)=>{
        setProcessing(id)
        try {
            await api.put(`/leaves/${id}`,{status})
            toast.success("Leave status updated successfully")
            onUpdate()
        } catch (err) {
            toast.error(err.response?.data?.message || "Error updating leave status")
            
        } finally{
            setProcessing(null)
        }   
    }
  return (
    <div className="card overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700/70 ">
                <h3>Recent Activites</h3>
            </div>
            <div className="overflow-x-auto ">
                <table className="table-modern ">
                    <thead>
                        <tr>
                            {isAdmin && <th className="px-6 py-4 text-left text-sm font-semibold text-slate-500 dark:text-slate-400 ">Employee</th>}
                            <th>Type</th>
                            <th>Dates</th>
                            <th>Reasons</th>
                            <th>Status</th>
                            {isAdmin && <th>Actions</th>}
                        </tr>
                    </thead>
                    <tbody>
                       {
                        leaves.length === 0 ?
                        (
                            <tr>
                                <td colSpan={isAdmin ? 6:5} className="text-center">
                                    No Leave History
                                </td>
                            </tr>
                        ) : (
                            leaves.map((h)=>{
                                return (    
                                    <tr key={h._id}>
                                        {isAdmin && <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300">{h.employee?.firstName} {h.employee?.lastName}</td>}
                                        <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300"><span>{h.leaveType}</span> </td>
                                        <td className="px-6 py-4 text-sm text-slate-500 dark:text-slate-400">{format(new Date(h.startDate),"MMM dd")} - {format(new Date(h.endDate),"MMM dd")}</td>
                                        <td className="px-6 py-4 max-w-xs truncate text-sm text-slate-500 dark:text-slate-400">{h.reason}</td>
                                        <td className="px-6 py-4 text-sm"><span className={`badge ${h.status === "APPROVED"? "badge-success" : h.status === "REJECTED"? "badge-danger" : "badge-warning"}`}>
                                            {h.status}</span> </td>
                                           {
                                            isAdmin && (
                                                <td className="px-6 py-4 text-sm">
                                                    {
                                                        h.status === "PENDING" && (
                                                            <div className="flex justify-center gap-2">
                                                                <button onClick={()=> handleStatusUpdate(h._id || h.id,"APPROVED")} disabled={!!Processing} className="p-1.5 rounded-md bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition-colors cursor-pointer">
                                                                    {
                                                                        Processing === (h._id || h.id )? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" /> 
                                                                    }
                                                                </button>
                                                                <button onClick={()=> handleStatusUpdate(h._id || h.id,"REJECTED")}  disabled={!!Processing}className="p-1.5 rounded-md bg-rose-50 text-rose-600 hover:bg-rose-100 transition-colors cursor-pointer">
                                                                    {
                                                                        Processing === (h._id || h.id )? <Loader2 className="w-4 h-4 animate-spin" /> : <X className="w-4 h-4" /> 
                                                                    }
                                                                </button>
                                                            </div>
                                                        )
                                                    }
                                                </td>
                                            )
                                           }
                                    </tr>
                                )
                            })   
                        )
                       }
                    </tbody>
                    
                </table>
            </div>
        </div>
  )
}

export default LeaveHistory