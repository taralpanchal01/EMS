import { X, Lock, KeyRound } from "lucide-react"
import { useState } from "react"
import { toast } from "react-hot-toast"
import api from "../api/axios"

const ChangePasswordModel = ({ isOpen, onClose }) => {
    const [loading, setLoading] = useState(false)
    const [formData, setFormData] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
    })

    if (!isOpen) return null;

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (formData.newPassword !== formData.confirmPassword) {
            toast.error("New passwords do not match")
            return
        }
        if (formData.newPassword.length < 6) {
            toast.error("Password must be at least 6 characters")
            return
        }

        setLoading(true)
        try {
            await api.post("/auth/change-password", {
                currentPassword: formData.currentPassword,
                newPassword: formData.newPassword
            })
            toast.success("Password updated successfully")
            setFormData({ currentPassword: "", newPassword: "", confirmPassword: "" })
            onClose()
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to update password")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in">
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-md p-6 relative animate-slide-up border border-slate-200/50 dark:border-slate-700/50">
                
                <button 
                    onClick={onClose} 
                    className="absolute top-4 right-4 p-1.5 rounded-full text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
                >
                    <X className="w-5 h-5" />
                </button>

                <div className="flex items-center gap-3 mb-6">
                    <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-lg dark:bg-indigo-500/10 dark:text-indigo-400">
                        <Lock className="w-6 h-6" />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50">
                            Change Password
                        </h2>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                            Update your account password
                        </p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                            Current Password
                        </label>
                        <div className="relative">
                            <input 
                                type="password" 
                                name="currentPassword"
                                value={formData.currentPassword}
                                onChange={handleChange}
                                required
                                className="pl-10"
                                placeholder="••••••••"
                            />
                            <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                            New Password
                        </label>
                        <div className="relative">
                            <input 
                                type="password" 
                                name="newPassword"
                                value={formData.newPassword}
                                onChange={handleChange}
                                required
                                className="pl-10"
                                placeholder="••••••••"
                            />
                            <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                            Confirm New Password
                        </label>
                        <div className="relative">
                            <input 
                                type="password" 
                                name="confirmPassword"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                required
                                className="pl-10"
                                placeholder="••••••••"
                            />
                            <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-4 mt-6 border-t border-slate-100 dark:border-slate-700">
                        <button 
                            type="button" 
                            onClick={onClose} 
                            className="btn-secondary cursor-pointer"
                        >
                            Cancel
                        </button>
                        <button 
                            type="submit" 
                            disabled={loading}
                            className="btn-primary cursor-pointer disabled:opacity-50"
                        >
                            {loading ? "Updating..." : "Update Password"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default ChangePasswordModel
