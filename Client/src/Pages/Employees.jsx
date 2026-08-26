
import { useCallback, useEffect, useState } from "react";
import { DEPARTMENTS } from "../assets/assets";
import { Plus, Search, X, Pencil, Trash2 } from "lucide-react";
import EmployeeForm from "../components/EmployeeForm";
import api from "../api/axios";
import { toast } from "react-hot-toast";

const Employees = () => {
  const [employee, setEmployee] = useState([])
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedDept, setSelectedDept] = useState("");
  const [editEmployee, setEditEmployee] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  let fetchEmployee = useCallback(async () => {
    setLoading(true)
    try {
      const url = selectedDept ? `/employees?department=${encodeURIComponent(selectedDept)}` : `/employees`
      const res = await api.get(url)
      setEmployee(res.data)
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not load employees")
    } finally {
      setLoading(false)
    }
  }, [selectedDept])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch on mount; state is set after await, not synchronously
    fetchEmployee();
  }, [fetchEmployee])

  // Actually calls the API. Previously this only filtered local state, so the
  // employee reappeared on the next reload and could still log in.
  const handleDelete = async (emp) => {
    if (deletingId) return
    if (!window.confirm(`Deactivate ${emp.firstName} ${emp.lastName}? They will no longer be able to log in.`)) return

    setDeletingId(emp.id)
    try {
      await api.delete(`/employees/${emp.id}`)
      toast.success(`${emp.firstName} has been deactivated`)
      await fetchEmployee()
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not deactivate employee")
    } finally {
      setDeletingId(null)
    }
  }

  // The server already filters by department; this only applies the search box.
  const filtered = employee.filter((emp) =>
    `${emp.firstName} ${emp.lastName} ${emp.position}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    // header 
    <div className="animate-fade-in-right">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50">Employees</h1>
          <p className="text-slate-500 dark:text-slate-400">Manage your employee records and information</p>
        </div>
        <button onClick={() => setShowCreateModal(true)} className="flex items-center gap-2 bg-[#5438dc] text-white px-6 py-3 rounded-lg font-medium hover:bg-indigo-700 transition-colors">
          <Plus size={16} />
          Add Employee
        </button>
      </div>

      {/* search bar  */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
          <input type="text" placeholder="Search Employee....." className="w-full pl-10" onChange={(e) => setSearch(e.target.value)} value={search} />
        </div>
        <select name="" value={selectedDept} onChange={(e) => setSelectedDept(e.target.value)} className="max-w-40">
          <option value="">All Department</option>
          {DEPARTMENTS.map((dept) => (
            <option key={dept} value={dept}>{dept}</option>
          ))}
        </select>
      </div>


      {/* employee cards */}

      {loading ? (
        <div className="flex justify-center p-12">
          <div className="animate-spin h-8 w-8 border-2 border-indigo-600 border-t-transparent rounded-full">

          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
            {
              filtered.length === 0 ? (
                <p>No Employees Found...</p>
              ) :
                (
                  filtered.map((employee) => (
                    <div key={employee.id} className="group bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700/70 overflow-hidden hover:shadow-md transition-all relative">
                      {/* Action Buttons - Hidden by default, shown on hover */}
                      <div className="absolute top-4 right-4 flex gap-2 z-10 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-[-10px] group-hover:translate-y-0">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditEmployee(employee);
                          }}
                          className="p-2 bg-white/90 backdrop-blur-sm text-indigo-600 rounded-lg shadow-sm hover:bg-indigo-600 hover:text-white transition-all duration-200 border border-slate-100 dark:border-slate-700/70"
                          title="Edit Employee"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(employee);
                          }}
                          disabled={deletingId === employee.id}
                          className="p-2 bg-white/90 backdrop-blur-sm text-rose-500 rounded-lg shadow-sm hover:bg-rose-500 hover:text-white transition-all duration-200 border border-slate-100 dark:border-slate-700/70 disabled:opacity-50"
                          title="Deactivate Employee"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>

                      {/* Top half with grey background, badge, and avatar */}
                      <div className="bg-[#f8fafc] dark:bg-slate-900 p-6 relative flex flex-col items-center justify-center h-48">
                        <span className="absolute top-4 left-4 bg-white dark:bg-slate-800 px-3 py-1.5 rounded-lg text-[13px] font-semibold text-slate-700 dark:text-slate-300 shadow-sm">
                          {employee.department}
                        </span>
                        <div className="w-24 h-24 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-500 font-bold text-3xl shadow-sm border border-indigo-50/50 mt-4">
                          {employee.firstName.charAt(0)}{employee.lastName.charAt(0)}
                        </div>
                      </div>
                      {/* Bottom half with name and role */}
                      <div className="p-5 bg-white dark:bg-slate-800 border-t border-slate-50 dark:border-slate-700/70">
                        <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50 mb-0.5">{employee.firstName} {employee.lastName}</h3>
                        <p className="text-[13px] text-slate-500 dark:text-slate-400 font-medium">{employee.position}</p>
                      </div>
                    </div>
                  ))
                )
            }
          </div>

          {/* create employee modal */}
          {
            showCreateModal && (
              <div className="fixed bg-black/30 backdrop-blur-sm inset-0 z-50 flex items-start justify-center p-4 overflow-y-auto" onClick={() => setShowCreateModal(false)}>
                <div className="relative bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-3xl my-8 animate-fade-in " onClick={(e) => e.stopPropagation()}>
                  <div className="flex items-center justify-between p-6 pb-0">
                    <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50">Create Employee</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Create a new employee record</p>
                    <button onClick={() => setShowCreateModal(false)} className="p-2 rounded-lg hover:bg-slate-100 dark:bg-slate-700/50 transition-colors text-slate-400 hover:text-slate-600 dark:text-slate-300 ">
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="p-6">
                     <EmployeeForm  onSuccess={()=>{ setShowCreateModal(false);fetchEmployee() } } onCancel={()=> setShowCreateModal(false)} />
                  </div>
                </div>
              </div>
            )
          }
        </>
      )}
      {/* EDIT employee */}
      {
        editEmployee && (
          <div onClick={() => setEditEmployee(null)} className="fixed bg-black/30 backdrop-blur-sm inset-0 z-50 flex items-start justify-center p-4 overflow-y-auto">
            <div onClick={(e) => e.stopPropagation()} className="relative bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-3xl my-8 animate-fade-in">
              <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-700/70">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50">Edit Employee</h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Update employee details</p>
                </div>
                <button onClick={() => setEditEmployee(null)} className="p-2 rounded-lg hover:bg-slate-100 dark:bg-slate-700/50 transition-colors text-slate-400 hover:text-slate-600 dark:text-slate-300">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6">
                {/* Form content would go here */}
                <div className="bg-slate-50 dark:bg-slate-900 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl p-8 text-center text-slate-400">
                 <EmployeeForm initialData={editEmployee} onSuccess={()=>{ setEditEmployee(null);fetchEmployee() } } onCancel={()=> setEditEmployee(null)} />
                </div>
              </div>
            </div>
          </div>  
        )
      }

    </div>
  )
}

export default Employees