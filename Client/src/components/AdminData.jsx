import { UsersIcon, BuildingIcon, CalendarIcon, FileTextIcon } from "lucide-react";

const DashBoardData = ({ data }) => {
    // Fallback to dummy data if not provided
    const stats = data?.overview || {
        totalEmployees: 3,
        departments: 10,
        todaysAttendance: 1,
        pendingLeaves: 1
    };

    const cards = [
        { icon: UsersIcon, value: stats.totalEmployees ?? 3, label: "Total Employees" },
        { icon: BuildingIcon, value: stats.departments ?? 10, label: "Departments" },
        { icon: CalendarIcon, value: stats.todaysAttendance ?? 1, label: "Today's Attendance" },
        { icon: FileTextIcon, value: stats.pendingLeaves ?? 1, label: "Pending Leaves" },
    ];

    return (
        <div className="space-y-8">
            {/* Header section */}
            <div>
                <h1 className="text-3xl font-bold text-slate-900 mb-1">
                    Dashboard
                </h1>
                <p className="text-sm text-slate-500 font-medium">
                    Welcome back, Admin — here's your overview
                </p>
            </div>

            {/* Cards section */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                {cards.map((card, index) => {
                    const Icon = card.icon;
                    return (
                        <div key={index} className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 flex items-center justify-between relative overflow-hidden group">
                            {/* Left thick border */}
                            <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-slate-400 group-hover:bg-indigo-500 transition-colors"></div>

                            <div className="pl-2">
                                <p className="text-sm font-semibold text-slate-500 mb-1">{card.label}</p>
                                <h3 className="text-3xl font-bold text-slate-900">{card.value}</h3>
                            </div>

                            <div className="w-12 h-12 rounded-lg bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                                <Icon size={24} strokeWidth={2} />
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}

export default DashBoardData;
