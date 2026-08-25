import { UsersIcon, BuildingIcon, CalendarIcon, FileTextIcon } from "lucide-react";
import { Link } from "react-router-dom";

// Field names must match the dashboard API exactly. They previously read a
// nested `overview` object that the server never sent, so every card silently
// fell back to a placeholder number.
const DashBoardData = ({ data }) => {
    const cards = [
        { icon: UsersIcon, value: data?.totalEmployees ?? 0, label: "Total Employees", to: "/employees" },
        { icon: BuildingIcon, value: data?.totalDepartments ?? 0, label: "Departments", to: "/employees" },
        { icon: CalendarIcon, value: data?.todayAttendance ?? 0, label: "Today's Attendance", to: null },
        { icon: FileTextIcon, value: data?.pendingLeaves ?? 0, label: "Pending Leaves", to: "/leave" },
    ];

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50 mb-1">
                    Dashboard
                </h1>
                <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
                    Welcome back, Admin — here's your overview
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                {cards.map((card) => {
                    const Icon = card.icon;
                    const content = (
                        <>
                            <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-slate-400 group-hover:bg-indigo-500 transition-colors"></div>
                            <div className="pl-2">
                                <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-1">{card.label}</p>
                                <h3 className="text-3xl font-bold text-slate-900 dark:text-slate-50 tabular-nums">{card.value}</h3>
                            </div>
                            <div className="w-12 h-12 rounded-lg bg-slate-50 dark:bg-slate-700/50 flex items-center justify-center text-slate-400 group-hover:bg-indigo-50 dark:group-hover:bg-indigo-500/10 group-hover:text-indigo-600 transition-colors">
                                <Icon size={24} strokeWidth={2} />
                            </div>
                        </>
                    );

                    const className = "card p-6 flex items-center justify-between relative overflow-hidden group";

                    return card.to ? (
                        <Link key={card.label} to={card.to} className={`${className} card-hover`}>
                            {content}
                        </Link>
                    ) : (
                        <div key={card.label} className={className}>
                            {content}
                        </div>
                    );
                })}
            </div>
        </div>
    )
}

export default DashBoardData;
