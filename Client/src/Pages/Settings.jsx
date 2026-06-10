import { useEffect, useState } from "react"
import { dummyProfileData } from "../assets/assets"
import Loading from "../components/Loading"
import { LockIcon } from "lucide-react"
import ProfileForm from "../components/profileForm"
import ChangePasswordModel from "../components/ChangePasswordModel"
import api from "../api/axios"
import { toast } from "react-hot-toast"
import { useAuth } from "../context/auth.context"

const Settings = () => {
  const[profile,setProfile] = useState(null)
  const[loading,setLoading] = useState(false)
  const [showPasswordModel,setShowPasswordModel] = useState(false)

  const {user} = useAuth()
const fetchProfile = async()=>{
  try{
    const res = await api.get("/profile")
  const profile = res.data
  if(profile) setProfile(profile)
  }catch(err){
    toast.error("Failed to fetch profile data")
  }finally{
    setLoading(false)
  }
}
useEffect(()=>{
  fetchProfile()
},[user])

if(loading){
  return <Loading />
}

  return (
    <div className="animate-fade-in"> 
    <div className="page-header">
      <h1 className="page-title">Settings</h1>
      <p className="page-subtitle"> Manage your profile and account settings </p>
    </div>

    {
      profile && <ProfileForm initialData={profile} onSuccess={fetchProfile}/>
    }
      <div className="card max-w-md p-6 flex items-center justify-between gap-6">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-slate-100 rounded-lg">
            <LockIcon className="w-6 h-6 text-slate-600" />
          </div>
          <div>
              <p className="font-semibold text-slate-900">Update Password</p>
              <p className="text-slate-500 text-sm">Keep your account secure by updating your password</p>
          </div>
        </div>
        <div></div>
        <button onClick={()=> setShowPasswordModel(true)} className=" btn-secondary text-sm cursor-pointer">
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