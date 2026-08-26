import { getDayTypeDisplay, getWorkingHoursDisplay } from "../assets/assets"
import { format } from "date-fns"

const AttendanceHistory = ({ history }) => {
  return (
        <div className="card overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700/70 ">
                <h3>Recent Activites</h3>
            </div>
            <div className="overflow-x-auto ">
                <table className="table-modern ">
                    <thead>
                        <tr>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-slate-500 dark:text-slate-400 ">Date</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-slate-500 dark:text-slate-400">Check In</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-slate-500 dark:text-slate-400">Check Out</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-slate-500 dark:text-slate-400">Working Hours</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-slate-500 dark:text-slate-400">Day Type</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-slate-500 dark:text-slate-400">Status</th>
                        </tr>
                    </thead>
                    <tbody>
                    {
                        history.length === 0 ?
                        (
                            <tr>
                                <td colSpan={6} className="text-center">
                                    No Attendance History
                                </td>
                            </tr>
                        ) : (
                            history.map((h)=>{
                                const dayType = getDayTypeDisplay(h)
                                return (
                                    <tr key={h._id}>
                                        <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300">{format(new Date(h.date),"MM/dd/yyyy")}</td>
                                        <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300">{h.checkIn ? format(new Date(h.checkIn),"hh:mm a") : "---"}</td>
                                        <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300">{h.checkOut ? format(new Date(h.checkOut),"hh:mm a") : "---"}</td>
                                        <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300">{getWorkingHoursDisplay(h)}</td>
                                        <td className="px-6 py-4">{dayType.label !== "-" ? <span className={`badge ${dayType.className}`}>{dayType.label}</span> : "---"} </td>
                                        <td className="px-6 py-4 "><span className={`badge ${h.status === "PRESENT" ? "badge-success" : h.status === "LATE" ? "badge-warning" : "badge-danger"}`}>{h.status}</span></td>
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

export default AttendanceHistory