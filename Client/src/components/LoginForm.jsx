import LoginLeftSide from "./LoginLeftSide"
import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { ArrowLeft, Eye, EyeOff } from "lucide-react"
import { useAuth } from "../context/auth.context"
import toast from "react-hot-toast"

const LoginForm = ({ roll, title, subtitle }) => {

    const [email,setEmail]= useState("");
    const [password,setPassword]= useState("");
    const[showpassword,setShowPassword]= useState(false);
    const [loading,setLoading]=useState(false);
    const [error,setError]=useState("");

    const {login} = useAuth();
    const navigate = useNavigate();

    const handleLogin= async(e)=>{
        e.preventDefault();
        setError("");
        setLoading(true);
        try{
            const user = await login({email,password,role_type:roll.toUpperCase()});
            toast.success("Login Success")
            navigate("/dashboard")
        }catch(err){
            const message = err.response?.data?.message || err.message || "Login Failed";
            setError(message);
            toast.error(message);
        }finally{
            setLoading(false)
        }
    }

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-white">
        <LoginLeftSide title={title} subtitle={subtitle} />
        <div className="w-full lg:w-1/2 flex flex-col items-center justify-center p-8 sm:p-12 lg:p-16 relative">
            <div className="w-full max-w-md">
                <Link to="/login" className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-indigo-600 mb-8 transition-colors group">
                    <ArrowLeft className="w-4 h-4 mr-2 transition-transform group-hover:-translate-x-1" />
                    Back to portal selection
                </Link>
                <div className="mb-8 text-center lg:text-left">
                    <h2 className="text-3xl font-bold text-slate-900 tracking-tight">{title || "Sign In"}</h2>
                    <p className="text-slate-500 mt-2 text-lg">Enter your credentials to access your {roll} account.</p>
                </div>
                {
                    error &&(
                        <div className="mb-6 px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-red-700">
                            {error}
                        </div>
                    )
                }
                {/* {Login Form} */}
                <form onSubmit={handleLogin}>
                    <div className="mb-6">
                        <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-2">
                            Email
                        </label>
                        <input type="email" value={email} onChange={(e)=>setEmail(e.target.value)} required placeholder="example123@gmail.com" id="email" className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                    </div>
                    <div className="mb-6">
                        <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-2">
                            Password
                        </label>
                        <div className="relative">
                            <input type={showpassword ? "text" : "password"} value={password} onChange={(e)=>setPassword(e.target.value)} required placeholder="********" id="password" className="w-full px-4 py-3 pr-12 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                            <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none" onClick={()=>setShowPassword(!showpassword)}>
                                {showpassword ? <EyeOff size={20} /> : <Eye size={20} />}
                            </button>
                        </div>
                    </div>
                    <button type="submit" disabled={loading} className="w-full bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 transition-colors disabled:bg-indigo-400">
                        {loading ? "Logging in..." : "Login"}
                    </button>
                </form>
            </div>
        </div>
    </div>
  )
}

export default LoginForm