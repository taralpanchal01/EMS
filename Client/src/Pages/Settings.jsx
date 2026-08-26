import { useCallback, useEffect, useState } from "react"
import Loading from "../components/Loading"
import { LockIcon } from "lucide-react"
import ProfileForm from "../components/profileForm"
import ChangePasswordModel from "../components/ChangePasswordModel"
import api from "../api/axios"
import { toast } from "react-hot-toast"
import { useAuth } from "../context/auth.context"

const Settings = () => {
  const [profile, setProfile] = useState(null)
  // Starts true: the page was rendering its empty state before the first
  // request had even returned.
  const [loading, setLoading] = useState(true)
  const [showPasswordModel, setShowPasswordModel] = useState(false)

  const { user } = useAuth()

  const fetchProfile = useCallback(async () => {
    try {
      const res = await api.get("/profile")
      if (res.data) setProfile(res.data)
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not load your profile")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch on mount; state is set after await, not synchronously
    fetchProfile()
  }, [fetchProfile, user])

  if (loading) return <Loading />

  const isAdmin = user?.role === "ADMIN"

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1 className="page-title">Settings</h1>
        <p className="page-subtitle">Manage your profile and account settings</p>
      </div>

      {/* The admin account has no employee record, so there is no profile to edit. */}
      {profile && !isAdmin && (
        <ProfileForm
          key={profile.id || profile._id}
          initialData={profile}
          onSuccess={fetchProfile}
        />
      )}

      <div className="card max-w-md p-6 flex items-center justify-between gap-6">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-slate-100 dark:bg-slate-700/50 rounded-lg">
            <LockIcon className="w-6 h-6 text-slate-600 dark:text-slate-300" />
          </div>
          <div>
            <p className="font-semibold text-slate-900 dark:text-slate-50">Update Password</p>
            <p className="text-slate-500 dark:text-slate-400 text-sm">Keep your account secure by updating your password</p>
          </div>
        </div>
        <button onClick={() => setShowPasswordModel(true)} className="btn-secondary text-sm cursor-pointer shrink-0">
          Change Password
        </button>
      </div>

      <ChangePasswordModel
        isOpen={showPasswordModel}
        onClose={() => setShowPasswordModel(false)}
      />
    </div>
  )
}

export default Settings
