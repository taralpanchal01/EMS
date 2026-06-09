import { useState } from "react"
import { useNavigate } from 'react-router-dom'
import { DEPARTMENTS } from "../assets/assets"
import { Loader2Icon } from "lucide-react"
import api from "../api/axios"
import toast from "react-hot-toast"



const EmployeeForm = ({ initialData, onSuccess, onCancel }) => {
    let navigate = useNavigate()
    const [loading, setLoading] = useState(false)
    const isEditMode = !!initialData

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        const formData = new FormData(e.currentTarget)
        if(isEditMode){
            const pwd = formData.get("password")
            if(!pwd) formData.delete("password")
        }
        try{
            const url = isEditMode ? `employees/${initialData.id}` : "/employees"
            const method = isEditMode ? 'put' : 'post'
            const payload = Object.fromEntries(formData)
            await api[method](url, payload)
            onSuccess ? onSuccess() : navigate("/employees")
            
        }catch(err){
            console.log(err)
            toast.error(err.response?.data?.message || "Error creating employee")
        }finally{   
            setLoading(false)
        }
    }
    return (
        <form onSubmit={handleSubmit} className="space-y-6 max-w-3xl animate-fade-in-right">
            {/* personal information */}
            <div className="card p-5 sm:p-6">
                <h3 className="text-lg font-semibold text-slate-900">Personal Information</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm text-slate-700">
                    <div>
                        <label className="block mb-1 font-medium">First Name <span className="text-rose-500">*</span></label>
                        <input type="text" name="firstName" required defaultValue={initialData?.firstName || ""} />
                    </div>
                    <div>
                        <label className="block mb-1 font-medium">Last Name <span className="text-rose-500">*</span></label>
                        <input type="text" name="lastName" required defaultValue={initialData?.lastName || ""} placeholder="Enter your last name" />
                    </div>

                    <div>
                        <label className="block mb-1 font-medium">Phone</label>
                        <input type="text" name="phone" placeholder="Enter your phone" />
                    </div>
                    <div>
                        <label className="block mb-1 font-medium">Join Date</label>
                        <input type="date" name="joinDate" defaultValue={initialData?.joinDate || ""} />
                    </div>
                    <div>
                        <label className="block mb-1 font-medium">Bio</label>
                        <textarea name="bio" defaultValue={initialData?.bio || ""} placeholder="Enter employee bio" className="w-full" rows="1"></textarea>
                    </div>


                </div>
            </div>
            {/* Employee Information */}
            <div className="card p-5 sm:p-6">
                <h3 className="text-lg font-semibold text-slate-900">Employee Information</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm text-slate-700">
                    <div>
                        <label className="block mb-1 font-medium">Department <span className="text-rose-500">*</span></label>
                        <select name="department" id="" defaultValue={initialData?.department || ""}>
                            <option value="">Select Department</option>
                            {
                                DEPARTMENTS.map((dept) => (
                                    <option value={dept} key={dept}>{dept}</option>

                                ))
                            }
                        </select>
                    </div>
                    <div>
                        <label className="block mb-1 font-medium">Position</label>
                        <input type="text" defaultValue={initialData?.position || ""} name="position" placeholder="Enter your position" />
                    </div>
                    <div>
                        <label className="block mb-1 font-medium">Basic Salary</label>
                        <input type="text" defaultValue={initialData?.basicSalary || 0} min="0" name="basicSalary" placeholder="Enter your basic salary" />
                    </div>
                    <div>
                        <label className="block mb-1 font-medium">Allowances</label>
                        <input type="text" defaultValue={initialData?.allowances || 0} min="0" name="allowances" placeholder="Enter your allowances" />
                    </div>
                    <div>
                        <label className="block mb-1 font-medium">Deductions</label>
                        <input type="text" defaultValue={initialData?.deductions || 0} min="0" name="deductions" placeholder="Enter your deductions" />
                    </div>
                    {
                        isEditMode && (
                            <div>
                                <label className="block mb-1 font-medium">Status</label>
                                <select name="status" id="" defaultValue={initialData?.status || ""}>
                                    <option value="">Select Status</option>
                                    <option value="ACTIVE">Active</option>
                                    <option value="INACTIVE">Inactive</option>
                                </select>
                            </div>
                        )
                    }

                </div>
            </div>

            {/* account setup */}
            <div>
                <h3 className="text-lg font-semibold text-slate-900">Account Setup</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm text-slate-700">
                    <div>
                        <label className="block mb-1 font-medium">Work Email <span className="text-rose-500">*</span></label>
                        <input type="email" name="email" required defaultValue={initialData?.email || ""} placeholder="Enter your email" />
                    </div>
                    {
                        !isEditMode && (
                            <div>
                                <label className="block mb-1 font-medium">Temporary Password <span className="text-rose-500">*</span></label>
                                <input type="password" name="password" required defaultValue={initialData?.password || ""} placeholder="Enter your password" />
                            </div>
                        )
                    }
                    {
                        isEditMode && (
                            <div>
                                <label className="block mb-1 font-medium">Password Change</label>
                                <input type="password" name="passwordChange" defaultValue={initialData?.passwordChange || ""} placeholder="Enter your new password" />
                            </div>
                        )
                    }
                    <div>
                        <label className=" mb-1 font-medium">System Role</label>
                        <select name="role" id="" defaultValue={initialData?.role || "EMPLOYEE"}>
                            <option value="">Select Role</option>
                            <option value="EMPLOYEE">Employee</option>
                            <option value="MANAGER">Manager</option>
                            <option value="ADMIN">ADMIN</option>
                        </select>
                    </div>

                </div>
            </div>

            {/* form action button */}
            <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-2">
                <button type="button" onClick={onCancel ? onCancel : () => navigate(-1)} className="btn-secondary">Cancel</button>
                <button type="submit" disabled={loading} className="btn-primary flex items-center justify-center">
                    {
                        loading && <Loader2Icon className="w-4 h-4 mr-2 animate-spin" />
                    }
                    {isEditMode ? "Update Employee" : "Create Employee"}
                </button>

            </div>
        </form>
    )
}

export default EmployeeForm