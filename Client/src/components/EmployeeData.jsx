import { CalendarIcon, DollarSignIcon, FileTextIcon, ArrowRight } from "lucide-react";

const EmployeeData = ({ data }) => {
    const emp = data?.employee || {
        firstName: "John",
        title: "Software Engineer",
        department: "Engineering",
        attendance: 20,
        leaves: 2,
        salary: "2,000"
    };

    const cards = [
        { icon: CalendarIcon, value: emp.attendance || 20, label: "Days Present" },
        { icon: FileTextIcon, value: emp.leaves || 2, label: "Pending Leaves" },
        { icon: DollarSignIcon, value: typeof emp.salary === 'string' && emp.salary.startsWith('$') ? emp.salary : `$${emp.salary || "2,000"}`, label: "Latest Payslip" },
    ];

    return (
        <div className="space-y-8">
            {/* Header section */}
            <div>
                <h1 className="text-3xl font-bold text-slate-900 mb-1">
                    Welcome, {emp.firstName || "John"}!
                </h1>
                <p className="text-sm text-slate-500 font-medium">
                    {emp.title || "Software Engineer"} - {emp.department || "Engineering"}
                </p>
            </div>

            {/* Cards section */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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

            {/* Action buttons */}
            <div className="flex flex-wrap items-center gap-4">
                <button className="flex items-center gap-2 bg-[#5438dc] text-white px-6 py-3 rounded-lg font-medium hover:bg-indigo-700 transition-colors shadow-md shadow-indigo-600/20">
                    Mark Attendance <ArrowRight size={18} />
                </button>
                <button className="bg-white text-slate-700 border border-slate-200 px-6 py-3 rounded-lg font-medium hover:bg-slate-50 transition-colors">
                    Apply for Leave
                </button>
            </div>
        </div>
    )
}

export default EmployeeData;