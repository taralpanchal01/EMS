import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { DEPARTMENTS } from "../assets/assets"
import { Loader2 } from "lucide-react"
import api from "../api/axios"
import toast from "react-hot-toast"

// The API stores joinDate as a full ISO timestamp, but <input type="date">
// only accepts yyyy-MM-dd and renders blank for anything else.
const toDateInput = (value) => (value ? String(value).slice(0, 10) : "")

const EmployeeForm = ({ initialData, onSuccess, onCancel }) => {
    const navigate = useNavigate()
    const [loading, setLoading] = useState(false)
    const isEditMode = !!initialData

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (loading) return

        const payload = Object.fromEntries(new FormData(e.currentTarget))

        // On edit a blank password box means "leave the password alone".
        if (isEditMode && !payload.password) {
            delete payload.password
        }

        setLoading(true)
        try {
            const url = isEditMode ? `/employees/${initialData.id}` : "/employees"
            const method = isEditMode ? "put" : "post"
            await api[method](url, payload)
            toast.success(isEditMode ? "Employee updated" : "Employee created")
            if (onSuccess) onSuccess()
            else navigate("/employees")
        } catch (err) {
            const fallback = isEditMode ? "Could not update employee" : "Could not create employee"
            toast.error(err.response?.data?.message || fallback)
        } finally {
            setLoading(false)
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-6 max-w-3xl animate-fade-in text-left">
            {/* personal information */}
            <div className="card p-5 sm:p-6">
                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50 mb-4">Personal Information</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm text-slate-700 dark:text-slate-300">
                    <div>
                        <label className="block mb-1 font-medium">First Name <span className="text-rose-500">*</span></label>
                        <input type="text" name="firstName" required defaultValue={initialData?.firstName || ""} placeholder="Enter first name" />
                    </div>
                    <div>
                        <label className="block mb-1 font-medium">Last Name <span className="text-rose-500">*</span></label>
                        <input type="text" name="lastName" required defaultValue={initialData?.lastName || ""} placeholder="Enter last name" />
                    </div>
                    <div>
                        <label className="block mb-1 font-medium">Phone</label>
                        {/* defaultValue is required here: without it an edit submits an
                            empty string and wipes the stored number. */}
                        <input type="tel" name="phone" defaultValue={initialData?.phone || ""} placeholder="Enter phone number" />
                    </div>
                    <div>
                        <label className="block mb-1 font-medium">Join Date</label>
                        <input type="date" name="joinDate" defaultValue={toDateInput(initialData?.joinDate)} />
                    </div>
                    <div className="sm:col-span-2">
                        <label className="block mb-1 font-medium">Bio</label>
                        <textarea name="bio" defaultValue={initialData?.bio || ""} placeholder="Enter employee bio" className="w-full" rows="2"></textarea>
                    </div>
                </div>
            </div>

            {/* employment information */}
            <div className="card p-5 sm:p-6">
                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50 mb-4">Employment Information</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm text-slate-700 dark:text-slate-300">
                    <div>
                        <label className="block mb-1 font-medium">Department <span className="text-rose-500">*</span></label>
                        <select name="department" required defaultValue={initialData?.department || ""}>
                            <option value="" disabled>Select Department</option>
                            {DEPARTMENTS.map((dept) => (
                                <option value={dept} key={dept}>{dept}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block mb-1 font-medium">Position</label>
                        <input type="text" name="position" defaultValue={initialData?.position || ""} placeholder="Enter position" />
                    </div>
                    <div>
                        <label className="block mb-1 font-medium">Basic Salary</label>
                        <input type="number" min="0" step="0.01" name="basicSalary" defaultValue={initialData?.basicSalary ?? 0} placeholder="Enter basic salary" />
                    </div>
                    <div>
                        <label className="block mb-1 font-medium">Allowances</label>
                        <input type="number" min="0" step="0.01" name="allowances" defaultValue={initialData?.allowances ?? 0} placeholder="Enter allowances" />
                    </div>
                    <div>
                        <label className="block mb-1 font-medium">Deductions</label>
                        <input type="number" min="0" step="0.01" name="deductions" defaultValue={initialData?.deductions ?? 0} placeholder="Enter deductions" />
                    </div>
                    {isEditMode && (
                        <div>
                            <label className="block mb-1 font-medium">Status</label>
                            {/* Named employmentStatus to match the API; as "status" the
                                field was ignored and everyone was reset to ACTIVE. */}
                            <select name="employmentStatus" defaultValue={initialData?.employmentStatus || "ACTIVE"}>
                                <option value="ACTIVE">Active</option>
                                <option value="INACTIVE">Inactive</option>
                            </select>
                        </div>
                    )}
                </div>
            </div>

            {/* account setup */}
            <div className="card p-5 sm:p-6">
                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50 mb-4">Account Setup</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm text-slate-700 dark:text-slate-300">
                    <div>
                        <label className="block mb-1 font-medium">Work Email <span className="text-rose-500">*</span></label>
                        <input type="email" name="email" required defaultValue={initialData?.email || ""} placeholder="Enter work email" />
                    </div>
                    <div>
                        <label className="block mb-1 font-medium">
                            {isEditMode ? "New Password" : <>Temporary Password <span className="text-rose-500">*</span></>}
                        </label>
                        {/* Both modes post `password` — the server reads no other name. */}
                        <input
                            type="password"
                            name="password"
                            required={!isEditMode}
                            minLength={8}
                            autoComplete="new-password"
                            placeholder={isEditMode ? "Leave blank to keep current" : "At least 8 characters"}
                        />
                    </div>
                    <div>
                        <label className="block mb-1 font-medium">System Role</label>
                        {/* Only the two roles the User schema accepts. MANAGER was
                            offered here but rejected on save. */}
                        <select name="role" defaultValue={initialData?.user?.role || "EMPLOYEE"}>
                            <option value="EMPLOYEE">Employee</option>
                            <option value="ADMIN">Admin</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* form action buttons */}
            <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-2">
                <button type="button" onClick={onCancel ? onCancel : () => navigate(-1)} className="btn-secondary">Cancel</button>
                <button type="submit" disabled={loading} className="btn-primary flex items-center justify-center">
                    {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    {isEditMode ? "Update Employee" : "Create Employee"}
                </button>
            </div>
        </form>
    )
}

export default EmployeeForm
