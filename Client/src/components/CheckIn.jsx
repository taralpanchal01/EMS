import { useState } from "react";
import { Loader2Icon, LogInIcon, LogOutIcon } from "lucide-react";
import api from "../api/axios";
import { toast } from "react-hot-toast";

const CheckIn = ({ todayRecord, onAction }) => {
    const [loading, setLoading] = useState(false);

    const handleAttendance = async () => {
        if (loading) return;
        setLoading(true);
        try{
            await api.post("/attendance")
            onAction()
        }
        catch(err){
            toast.error(err.response?.data?.message || "Error processing attendance")
        }
        setLoading(false)
    };

    const isCheckedIn = !!(todayRecord?.checkIn && !todayRecord?.checkOut) || !!todayRecord?.isCheckedIn;
    const isCheckedOut = !!(todayRecord?.checkOut || todayRecord?.CheckOut);

    if (isCheckedOut) {
        return (
            <div className="text-center py-8 bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-6 animate-slide-up">
                <p className="text-emerald-700 font-medium text-sm">
                    You have already checked out for today.
                    <br />
                    <span className="text-xs text-emerald-600 font-normal">Come back tomorrow to clock in again!</span>
                </p>
            </div>
        );
    }

    return (
        <div className="absolute bottom-4 right-4 flex flex-col z-1">
            <button
                onClick={handleAttendance}
                disabled={loading}
                className={`flex items-center justify-center gap-3 px-5 py-2.5 rounded-xl bg-linear-to-r text-white shadow-md hover:shadow-lg transition-all duration-200 active:scale-[0.98] disabled:opacity-50 cursor-pointer ${
                    isCheckedIn 
                        ? "from-slate-700 to-slate-900 hover:from-slate-800 hover:to-slate-950" 
                        : "from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800"
                }`}
            >
                {loading ? (
                    <Loader2Icon className="size-5 animate-spin text-white" />
                ) : isCheckedIn ? (
                    <LogOutIcon className="size-5 text-rose-200" />
                ) : (
                    <LogInIcon className="size-5 text-indigo-100" />
                )}
                <div className="relative flex flex-col items-start text-left">
                    <h2 className="text-sm font-semibold text-white leading-tight">
                        {loading ? "Processing..." : isCheckedIn ? "Clock Out" : "Clock In"}
                    </h2>
                    <p className={`text-[10px] tracking-wide mt-0.5 ${isCheckedIn ? "text-slate-300" : "text-indigo-200"}`}>
                        {isCheckedIn ? "End your shift" : "Start your shift"}
                    </p>
                </div>
            </button>
        </div>
    );
};

export default CheckIn;
