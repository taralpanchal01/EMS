import { CalendarIcon, DollarSignIcon, FileTextIcon, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

const formatCurrency = (amount) =>
    typeof amount === "number" ? `$${amount.toLocaleString()}` : "—";

// Reads the real dashboard payload. The counts live at the top level, not on
// `employee`, and the job title field is `position`.
const EmployeeData = ({ data }) => {
    const emp = data?.employee ?? {};

    const cards = [
        {
            icon: CalendarIcon,
            value: data?.currentMonthAttendances ?? 0,
            label: "Days Present This Month",
        },
        {
            icon: FileTextIcon,
            value: data?.pendingLeaves ?? 0,
            label: "Pending Leaves",
        },
        {
            icon: DollarSignIcon,
            value: formatCurrency(data?.latestPayslip?.netSalary),
            label: "Latest Payslip",
        },
    ];

    const fullName = [emp.firstName, emp.lastName].filter(Boolean).join(" ");
    const subtitle = [emp.position, emp.department].filter(Boolean).join(" · ");

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50 mb-1">
                    Welcome{fullName ? `, ${fullName}` : ""}!
                </h1>
                {subtitle && (
                    <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">{subtitle}</p>
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {cards.map((card) => {
                    const Icon = card.icon;
                    return (
                        <div key={card.label} className="card p-6 flex items-center justify-between relative overflow-hidden group">
                            <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-slate-400 group-hover:bg-indigo-500 transition-colors"></div>
                            <div className="pl-2">
                                <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-1">{card.label}</p>
                                <h3 className="text-3xl font-bold text-slate-900 dark:text-slate-50 tabular-nums">{card.value}</h3>
                            </div>
                            <div className="w-12 h-12 rounded-lg bg-slate-50 dark:bg-slate-700/50 flex items-center justify-center text-slate-400 group-hover:bg-indigo-50 dark:group-hover:bg-indigo-500/10 group-hover:text-indigo-600 transition-colors">
                                <Icon size={24} strokeWidth={2} />
                            </div>
                        </div>
                    )
                })}
            </div>

            <div className="flex flex-wrap items-center gap-4">
                <Link to="/attendance" className="btn-primary flex items-center gap-2">
                    Mark Attendance <ArrowRight size={18} />
                </Link>
                <Link to="/leave" className="btn-secondary">
                    Apply for Leave
                </Link>
            </div>
        </div>
    )
}

export default EmployeeData;
