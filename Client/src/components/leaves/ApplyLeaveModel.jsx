import { CalendarDays, FileText, Loader2Icon, Send, X } from "lucide-react";
import { useState } from "react";

const ApplyLeaveModel = ({open, onClose, onSuccess}) => {

    const [loading,setLoading] = useState(false)

    const today = new Date()
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1);

    const minDate = tomorrow.toISOString().split("T")[0]
    const handleSubmit = async(e)=>{
        e.preventDefault();
    }
    
    if(!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm" onClick={onClose}>
        <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg animate-fade-in " onClick={(e)=> e.stopPropagation()}>
            {/* header  */}
            <div className="flex items-center justify-between p-6 pb-0">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">Apply for Leave</h2>
                    <p className="text-sm text-slate-600">Submit your leave request</p>
                </div>
                <button onClick={onClose} className="p-2 rounded-lg hover:bg-slate-100 transition-colors text-slate-400 hover:text-slate-600">
                    <X className="w-5 h-5" />
                </button>
            </div>

            <form className="p-6 space-y-5" onSubmit={handleSubmit}>
                {/* leave type  */}
                <div>
                    <label htmlFor="" className="flex items-center gap-2 text-sm font-medium text-slate-700 mb-2">
                        <FileText className="w-4 h-4 text-slate-400" />
                        <span>Leave Type</span>
                    </label>
                    <select name="type" required className="w-full">
                        <option value="SICK_LEAVE">Sick Leave</option>
                        <option value="CASUAL_LEAVE">Casual Leave</option>
                        <option value="LEAVE_WITHOUT_PAY">Leave Without Pay</option>
                        <option value="FESTIVAL_HOLIDAY">Festival Holiday</option>
                    </select>
                </div>
                {/* duration */}
                <div>
                    <label htmlFor="" className="flex items-center gap-2 text-sm font-medium text-slate-700 mb-2">
                        <CalendarDays className="w-4 h-4 text-slate-400" />
                        <span>Leave Duration</span>
                    </label>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="" className="text-sm text-slate-600 mb-1">From</label>
                            <input type="date" name="startDate" min={minDate} required className="w-full" />
                        </div>
                        <div>
                            <label htmlFor="" className="text-sm text-slate-600 mb-1">To</label>
                            <input type="date" name="endDate" min={minDate} required className="w-full" />
                        </div>
                    </div>
                </div>  
                {/* reason */}
                <div>
                    <label htmlFor="" className="flex items-center gap-2 text-sm font-medium text-slate-700 mb-2">
                        <FileText className="w-4 h-4 text-slate-400" />
                        <span>Reason</span>
                    </label>
                    <textarea name="reason" rows={4} required className="w-full" placeholder="Enter reason for leave"></textarea>
                </div>
                {/* buttons */}
                <div className="flex gap-3 pt-2">
                    <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
                    <button type="submit" onClick={onClose} disabled={loading} className="btn-primary flex-1 flex items-center justify-center">
                        {loading ? <Loader2Icon className="animate-spin w-4 h-4"/>: <Send className="w-4 h-4" />}
                        {loading ? "Submitting...": "Apply Leave"}
                    </button>
                </div>
            </form>

        </div>
    </div>
  )
}

export default ApplyLeaveModel