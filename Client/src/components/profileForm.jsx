import { Save, User } from "lucide-react"
import { useState } from "react"
import { toast } from "react-hot-toast"
import api from "../api/axios"

const ProfileForm = ({initialData, onSuccess}) => {
    const [loading, setLoading] = useState(false)
    const [formData, setFormData] = useState({
        firstName: initialData?.firstName || "",
        lastName: initialData?.lastName || "",
        email: initialData?.email || "",
        position: initialData?.position || "",
        bio: initialData?.bio || ""
    })

    const handleChange = (e) => {
        setFormData({...formData, [e.target.name]: e.target.value})
    }

    const handleSubmit = async (e) => {
      e.preventDefault()
      if (loading) return
      setLoading(true)
      try {
        // Sends the controlled state as JSON. It previously built a local
        // FormData that shadowed this state and posted multipart, which the
        // API does not parse.
        await api.put("/profile", {
          firstName: formData.firstName,
          lastName: formData.lastName,
          position: formData.position,
          bio: formData.bio,
        })
        toast.success("Profile updated successfully")
        onSuccess?.()
      } catch (err) {
        toast.error(err.response?.data?.message || "Failed to update profile")
      } finally {
        setLoading(false)
      }
    }

  return (
    <form onSubmit={handleSubmit} className="card p-5 sm:p-6 mb-6 animate-slide-up">
        <h2 className="text-base font-medium text-slate-900 dark:text-slate-50 mb-6 pb-4 border-b border-slate-100 dark:border-slate-700/50 flex items-center gap-2">
            <User className="w-5 h-5 text-slate-400" /> Public Profile
        </h2>

        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">First Name</label>
                    <input 
                        type="text" 
                        name="firstName" 
                        value={formData.firstName} 
                        onChange={handleChange} 
                        placeholder="e.g. John"
                    />
                </div>
                <div>
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Last Name</label>
                    <input 
                        type="text" 
                        name="lastName" 
                        value={formData.lastName} 
                        onChange={handleChange} 
                        placeholder="e.g. Doe"
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Email</label>
                    <input 
                        type="email" 
                        name="email" 
                        value={formData.email} 
                        disabled 
                        className="opacity-70 cursor-not-allowed" 
                    />
                </div>
                <div>
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Position</label>
                    <input 
                        type="text" 
                        name="position" 
                        value={formData.position} 
                        onChange={handleChange} 
                        placeholder="e.g. Software Engineer"
                    />
                </div>
            </div>

            <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Bio</label>
                <textarea 
                    name="bio" 
                    value={formData.bio} 
                    onChange={handleChange}
                    rows="3"
                    placeholder="Write a brief bio..."
                ></textarea>
                <p className="text-xs text-slate-500 mt-2">This will be displayed on your profile.</p>
            </div>

            <div className="flex justify-end pt-4 mt-6">
                <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2 cursor-pointer disabled:opacity-50">
                    <Save className="w-4 h-4" />
                    {loading ? "Saving..." : "Save Changes"}
                </button>
            </div>
        </div>
    </form>
  )
}

export default ProfileForm