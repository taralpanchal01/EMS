import { useCallback, useEffect, useState } from "react"
import Loading from "../components/Loading"
import { PalmtreeIcon, PlusIcon, ThermometerIcon, UmbrellaIcon } from "lucide-react"
import LeaveHistory from "../components/leaves/LeaveHistory"
import ApplyLeaveModel from "../components/leaves/ApplyLeaveModel"
import api from "../api/axios"
import { toast } from "react-hot-toast"
import { useAuth } from "../context/auth.context"

const Leave = () => {
  const { user } = useAuth();
  const [leaves, setLeaves] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModel, setShowModel] = useState(false)
  const [isdeleted, setIsDeleted] = useState(false)
  const isAdmin = user?.role === "ADMIN";

  const fetchLeaves = useCallback(async () => {
    try {
      const res = await api.get("/leaves")
      setLeaves(res.data.data || [])
      if (res.data.employee?.isDeleted) {
        setIsDeleted(true)
      }
    } catch {
      toast.error("Could not load leave data")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch on mount; state is set after await, not synchronously
    fetchLeaves();
  }, [fetchLeaves])

  if (loading) return <Loading />

  const approvedLeaves = leaves.filter((leave) => leave.status === "APPROVED")
  const sickCount = approvedLeaves.filter((l) => l.leaveType === "SICK").length;
  const casualCount = approvedLeaves.filter((l) => l.leaveType === "CASUAL").length;
  const annualCount = approvedLeaves.filter((l) => l.leaveType === "ANNUAL").length;

  const leaveStates = [
    { label: "Sick Leave", value: sickCount, icon: ThermometerIcon },
    { label: "Casual Leave", value: casualCount, icon: UmbrellaIcon },
    { label: "Annual Leave", value: annualCount, icon: PalmtreeIcon },



  ]
  return (
    <div className="animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div className="page-header">
          <h1 className="page-title">Leave Management</h1>
          <p className="page-subtitle">{isAdmin ? "Manage all employee leaves" : "Your leave records"}</p>
        </div>
        {
          !isAdmin && !isdeleted &&
          (
            <button onClick={() => setShowModel(true)} className="btn-primary flex items-center gap-2 w-full sm:w-auto justify-center">
              <PlusIcon className="w-4 h-4 mr-1" />
              Apply for Leave
            </button>
          )
        }
      </div>
      {
        !isAdmin && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5 mb-8 ">
            {
              leaveStates.map((s) => (
                <div key={s.label} className="card card-hover p-5 sm:p-6 flex items-center gap-4 relative overflow-hidden group">
                  <div className="absolute left-0 top-0 bottom-0 w-1 rounded-r-full bg-slate-300 group-hover:bg-indigo-500 transition-all duration-300"></div>
                  <div className="p-3 bg-slate-100 dark:bg-slate-700/50 rounded-xl group-hover:bg-indigo-50 transition-colors duration-300">
                    <s.icon className="w-5 h-5 text-slate-500 dark:text-slate-400 group-hover:text-indigo-600 transition-colors duration-300 group-hover:scale-110 transition-transform duration-300" />
                  </div>
                  <div>
                    <p className="text-slate-500 dark:text-slate-400 font-medium text-sm">{s.label}</p>
                    <p className="text-2xl font-bold text-slate-800 dark:text-slate-100 ">{s.value}<span className="text-xs font-normal text-slate-400 ml-1">taken</span></p>
                  </div>
                </div>
              ))
            }

          </div>
        )
      }
      <LeaveHistory leaves={leaves} isAdmin={isAdmin} onUpdate={fetchLeaves} />
      <ApplyLeaveModel open={showModel} onClose={() => setShowModel(false)} onSuccess={fetchLeaves} />
    </div>
  )
}

export default Leave