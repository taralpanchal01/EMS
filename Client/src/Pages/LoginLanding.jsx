import { Link } from "react-router-dom";
import LoginLeftSide from "../components/LoginLeftSide";
import { Shield, ArrowRight, User } from 'lucide-react';
import { useAuth } from "../context/auth.context";
import Loading from "../components/Loading";
import { Navigate } from "react-router-dom";
const LoginLanding = ({ title, subtitle }) => {

    const {user,loading}=useAuth()
    if(loading) return <Loading />
    if(user) return <Navigate to="/dashboard" />

    const portals = [{
        to: "/login/admin",
        roll: 'admin',
        title: 'Admin Portal',
        subtitle: 'Complete access to manage the workforce, oversee leave requests, and handle payroll operations',
        icon: Shield,
        color: "text-indigo-600",
        bgColor: "bg-indigo-50",
        borderColor: "group-hover:border-indigo-300",
        hoverColor: "group-hover:text-indigo-600"
    }, {
        to: "/login/employee",
        roll: 'employee',
        title: 'Employee Portal',
        subtitle: 'Access your personal dashboard to mark daily attendance, request time off, and view payslips',
        icon: User,
        color: "text-emerald-600",
        bgColor: "bg-emerald-50",
        borderColor: "group-hover:border-emerald-300",
        hoverColor: "group-hover:text-emerald-600"
    }];

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-white">
        <LoginLeftSide title={title} subtitle={subtitle} />
        
        <div className="w-full lg:w-1/2 flex flex-col items-center justify-center p-8 sm:p-12 lg:p-16 relative">
            <div className="w-full max-w-md">
                {/* Header */}
                <div className="mb-10 text-center lg:text-left">
                    <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Welcome Back</h2>
                    <p className="text-slate-500 mt-2 text-lg">Select your portal to sign in securely.</p>
                </div>

                {/* Portal List */}
                <div className="space-y-4">
                    {portals.map((portal) => {
                        const Icon = portal.icon;
                        return (
                            <Link 
                                key={portal.roll} 
                                to={portal.to} 
                                className={`group flex items-center p-5 rounded-2xl border border-slate-200 bg-white transition-all duration-300 hover:shadow-xl hover:shadow-slate-200/50 hover:-translate-y-1 ${portal.borderColor}`}
                            >
                                {/* Icon */}
                                <div className={`flex-shrink-0 w-14 h-14 rounded-full flex items-center justify-center ${portal.bgColor} ${portal.color} transition-transform duration-300 group-hover:scale-110`}>
                                    <Icon className="w-7 h-7" strokeWidth={2} />
                                </div>
                                
                                {/* Text */}
                                <div className="ml-5 flex-1">
                                    <h3 className="text-lg font-semibold text-slate-900 transition-colors duration-300">
                                        {portal.title}
                                    </h3>
                                    <p className="text-sm text-slate-500 mt-1 leading-snug">
                                        {portal.subtitle}
                                    </p>
                                </div>

                                {/* Arrow */}
                                <div className={`ml-4 flex-shrink-0 text-slate-300 transition-colors duration-300 ${portal.hoverColor}`}>
                                    <ArrowRight className="w-6 h-6 transition-transform duration-300 group-hover:translate-x-1" />
                                </div>
                            </Link>
                        );
                    })}
                </div>

                {/* Footer Help */}
                <div className="mt-12 text-center lg:text-left">
                    <p className="text-sm text-slate-500">
                        Need help accessing your account?{" "}
                        <a href="#" className="font-medium text-indigo-600 hover:text-indigo-500 hover:underline transition-colors">
                            Contact IT Support
                        </a>
                    </p>
                </div>
            </div>
        </div>
    </div>
  )
}

export default LoginLanding;