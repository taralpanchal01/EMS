import { useCallback, useEffect, useState } from "react";
import Loading from "../components/Loading";
import CheckIn from "../components/CheckIn";
import AttendanceState from "../components/AttendanceState";
import AttendanceHistory from "../components/AttendanceHistory";
import api from "../api/axios";
import { toast } from "react-hot-toast";
import { AlertCircleIcon } from "lucide-react";

const Attendance = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isDeleted, setIsDeleted] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const res = await api.get("/attendance")
      const json = res.data
      setHistory(json.data || [])
      setIsDeleted(Boolean(json.employee?.isDeleted))
    }
    catch (err) {
      toast.error(err.response?.data?.message || "Could not load your attendance")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch on mount; state is set after await, not synchronously
    fetchData()
  }, [fetchData])

  if (loading) return <Loading />

  const todayRecord = history.find(
    (record) => record.date && new Date(record.date).toDateString() === new Date().toDateString()
  );

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1 className="page-title">Attendance</h1>
        <p className="page-subtitle">Track your attendance and working hours</p>
      </div>

      {isDeleted ? (
        // Previously rendered a spinner that never resolved, which read as a
        // hung page rather than an explanation.
        <div className="card p-5 mb-8 flex items-start gap-3 border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10">
          <AlertCircleIcon className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-amber-900 dark:text-amber-200">Your account is inactive</p>
            <p className="text-sm text-amber-800 dark:text-amber-300/80 mt-0.5">
              You can still review your past attendance, but clocking in is disabled. Contact your admin if this looks wrong.
            </p>
          </div>
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-8">
          <CheckIn todayRecord={todayRecord} onAction={fetchData} />
        </div>
      )}

      <AttendanceState history={history} />
      <AttendanceHistory history={history} />
    </div>
  )
}

export default Attendance
