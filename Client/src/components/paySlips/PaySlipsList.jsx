import { format } from "date-fns"
import { Download } from "lucide-react"

const PaySlipsList = ({ paySlips = [], isAdmin }) => {
  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="table-modern">
          <thead>
            <tr>
              {isAdmin && <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Employee</th>}
              <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Period</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Basic Salary</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Net Salary</th>
              <th className="px-6 py-4 text-center text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody>
            {paySlips.length === 0 ? (
              <tr>
                <td colSpan={isAdmin ? 5 : 4} className="text-center py-8 text-slate-400">
                  No Payslips Found
                </td>
              </tr>
            ) : (
              paySlips.map((h) => {
                const periodDate = new Date(h.year, h.month - 1)
                const formattedPeriod = isNaN(periodDate.getTime()) 
                  ? `${h.month}/${h.year}` 
                  : format(periodDate, "MMMM yyyy")

                return (
                  <tr key={h._id || h.id}>
                    {isAdmin && (
                      <td className="px-6 py-4 text-sm font-medium text-slate-800 dark:text-slate-100">
                        {h.employee ? `${h.employee.firstName} ${h.employee.lastName}` : "—"}
                      </td>
                    )}
                    <td className="px-6 py-4 text-sm text-slate-500 dark:text-slate-400">
                      {formattedPeriod}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-500 dark:text-slate-400">
                      {h.basicSalary != null ? `$${h.basicSalary.toLocaleString()}` : "—"}
                    </td>
                    <td className="px-6 py-4 text-sm font-semibold text-slate-900 dark:text-slate-50">
                      {h.netSalary != null ? `$${h.netSalary.toLocaleString()}` : "—"}
                    </td>
                    <td className="px-6 py-4 text-sm text-center">
                      <button
                        onClick={() => window.open(`/print/payslips/${h.id || h._id}`)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded text-blue-600 bg-blue-50 hover:bg-blue-100 transition-colors ring-1 ring-blue-600/20 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download</span>
                      </button>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default PaySlipsList