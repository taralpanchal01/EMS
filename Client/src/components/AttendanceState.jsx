import { AlertCircleIcon, Calendar1Icon, ClockIcon } from "lucide-react";

const AttendanceState = ({ history }) => {
    const totalPresent = history.filter((h) => h.status === "PRESENT" || h.status === "LATE").length;
    const totalLate = history.filter((h) => h.status === "LATE").length;

    const validHistory = history.filter((h) => h.checkOut != null && typeof h.workingHours === 'number');
    const avgHrsNum = validHistory.length 
        ? (validHistory.reduce((acc, curr) => acc + curr.workingHours, 0) / validHistory.length)
        : 0;

    const hrs = Math.floor(avgHrsNum);
    const mins = Math.round((avgHrsNum - hrs) * 60);
    const avgHrsStr = `${hrs}h ${mins}m`;

    const state = [
        {
            label: "Days Present", 
            value: totalPresent, 
            icon: Calendar1Icon
        },
        {
            label: "Days Late", 
            value: totalLate,
            icon: AlertCircleIcon
        },
        {
            label: "Average Work hrs",
            // Was hardcoded to "8h 30m" while avgHrsStr, computed just above
            // from the real records, went unused.
            value: validHistory.length ? avgHrsStr : "--",
            icon: ClockIcon
        }
    ];

    return (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5 mb-8">
            {
                state.map((s) => (
                    <div key={s.label} className="card card-hover p-5 sm:p-6 flex items-center gap-4 relative overflow-hidden group">
                        {/* Interactive Left Border Accent */}
                        <div className="absolute left-0 top-0 bottom-0 w-1 rounded-r-full bg-slate-300 group-hover:bg-indigo-500 transition-all duration-300" />
                        
                        {/* Icon Container */}
                        <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl group-hover:bg-indigo-50 transition-colors duration-300">
                            <s.icon className="w-5 h-5 text-slate-500 dark:text-slate-400 group-hover:text-indigo-600 transition-colors duration-300 group-hover:scale-110 transition-transform duration-300" />
                        </div>

                        {/* Text Content */}
                        <div>
                            <h3 className="text-slate-500 dark:text-slate-400 font-medium mb-0.5 text-sm">{s.label}</h3>
                            <p className="text-xl sm:text-2xl font-bold text-slate-800 dark:text-slate-100 group-hover:text-indigo-600 transition-colors duration-300">{s.value}</p>
                        </div>
                    </div>
                ))
            }
        </div>
    );
};

export default AttendanceState;
