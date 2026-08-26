import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import {CalendarIcon, DollarSignIcon, FileTextIcon, LayoutGridIcon, MenuIcon, SettingsIcon, UserIcon, XIcon, ChevronRight, LogOut, Sun, Moon, Loader2} from 'lucide-react'
import { useAuth } from "../context/auth.context";
import api from "../api/axios";

const SideBar = () => {
    const {user,loading,logout} = useAuth();
    const {pathname} = useLocation();
    
    const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');
    const [username, setUsername] = useState("");
    const [mobileOpen, setMobileOpen] = useState(false);

    useEffect(() => {
        const handleThemeChange = () => {
            setTheme(localStorage.getItem('theme') || 'light');
        };
        window.addEventListener('theme-change', handleThemeChange);
        return () => window.removeEventListener('theme-change', handleThemeChange);
    }, []);

    const toggleTheme = () => {
        const currentTheme = localStorage.getItem('theme') || 'light';
        const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        if (nextTheme === 'dark') {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
        
        localStorage.setItem('theme', nextTheme);
        window.dispatchEvent(new Event('theme-change'));
    };

    const role = user?.role;
    const navItems = [
        {name: "Dashboard",href:"/dashboard",icon:LayoutGridIcon},
        role === "ADMIN" ? 
        {name:"Employees",href:"/employees",icon:UserIcon} :
        {name:"Attendance",href:"/attendance",icon:CalendarIcon},
        {name:"Leaves",href:"/leave",icon:FileTextIcon},
        {name:"PaySlips",href:"/payslip",icon:DollarSignIcon},
        {name:"Settings",href:"/settings",icon:SettingsIcon}
        
    ]

    const handleLogout = () => {
        logout();
        window.location.href = "/login";
    };

    useEffect(()=>{
        let cancelled = false;
        api.get('/profile').then(({data})=>{
            if(!cancelled && data.firstName){
                setUsername(`${data.firstName} ${data.lastName || ""}`.trim());
            }
        }).catch(()=>{
            // A failed profile lookup just leaves the name blank; the 401
            // interceptor handles an expired session.
        });
        return ()=>{ cancelled = true };
    },[]);

    // The mobile drawer closes from the link that caused the navigation
    // (see closeMobile below) rather than from an effect watching pathname.

    const sideBarContent =(
        <>
            {/* brand header  */}
            <div className="px-5 pt-6 pb-5 border-b border-white/10 backdrop-blur-sm bg-white/5">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-purple-600 flex items-center justify-center text-white font-bold shrink-0">
                        <UserIcon className="text-white size-6" />
                    </div>
                    <div className="flex flex-col">
                        <span className="text-lg font-bold">Employee</span>
                        <p className="text-xs opacity-80">Management System</p>
                    </div>
                    <button onClick={()=>setMobileOpen(false)} className="lg:hidden text-slate-300 hover:text-white p-1 rounded-md hover:bg-white/10">
                        <XIcon className="size-5" />
                    </button>
                </div>
            </div>
            <div className="flex-1 overflow-y-auto py-2 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
                {/* user profile card  */}
                <div className="px-4 mt-4">
                    <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/50 border border-white/5 hover:bg-slate-800 transition-colors cursor-pointer group">
                        <div className="w-10 h-10 rounded-lg bg-slate-700/50 flex items-center justify-center text-white font-semibold text-lg shrink-0 group-hover:bg-slate-700 transition-colors">
                            {username ? username.charAt(0).toUpperCase() : 'J'}
                        </div>
                        <div className="flex flex-col">
                            <span className="text-sm font-semibold text-white">{username || "John Doe"}</span>
                            <span className="text-xs text-slate-400">{role === "ADMIN" ? "Administration" : "Employee"}</span>
                        </div>
                    </div>
                </div>

                {/* {section label } */}
                <div className="px-5 pt-5 pb-2">
                    <h2 className="text-xs uppercase tracking-widest font-bold text-slate-500">Navigation</h2>
                </div>
                {loading ? (
                    <div className="flex items-center gap-2 text-slate-300">
                        <Loader2 className="animate-spin w-4 h-4" />
                        <span className="text-sm">Loading...</span>
                        
                    </div>
                ):(
                    navItems.map((item)=>{
                        const Icon = item.icon;
                        const isActive = pathname === item.href;
                        return (
                            <Link to={item.href} key={item.name} onClick={() => setMobileOpen(false)} className={`relative flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200 ${
                                isActive ? "bg-indigo-950/50 text-indigo-200" : "text-slate-300 hover:bg-white/5 hover:text-white"
                            }`}>
                                {/* Active Left Indicator */}
                                {isActive && (
                                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-indigo-500 rounded-r-full"></div>
                                )}
                                
                                <div className="flex items-center gap-3">
                                    <Icon className={`size-5 ${isActive ? "text-indigo-400" : ""}`} />
                                    <span className="font-medium">{item.name}</span>
                                </div>
                                
                                {/* Active Right Arrow */}
                                {isActive && (
                                    <ChevronRight className="size-4 text-indigo-400/70" />
                                )}
                            </Link>
                        )
                    })
                )}
                {/* navigation links */}
                <div className="px-3 space-y-1">
                    
                </div>
            </div>
            
            {/* theme toggle and logout button */}
            <div className="p-4 mt-auto border-t border-white/10 space-y-1.5">
                <button onClick={toggleTheme} className="flex items-center gap-3 px-4 py-2.5 w-full rounded-xl text-slate-300 hover:bg-white/5 hover:text-white transition-all duration-200 cursor-pointer">
                    {theme === 'dark' ? (
                        <>
                            <Sun className="size-5 text-amber-400 animate-pulse shrink-0" />
                            <span className="font-medium">Light Mode</span>
                        </>
                    ) : (
                        <>
                            <Moon className="size-5 text-indigo-400 shrink-0" />
                            <span className="font-medium">Dark Mode</span>
                        </>
                    )}
                </button>
                <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-2.5 w-full rounded-xl text-slate-300 hover:bg-red-500/10 hover:text-red-400 transition-all duration-200 cursor-pointer">
                    <LogOut className="size-5 shrink-0" />
                    <span className="font-medium">Logout</span>
                </button>
            </div>
        </>
    )

    
  return (
    <>
    {/* mobile button  */}
    <button onClick={()=> setMobileOpen(true)} className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-slate-900 text-white rounded-lg shadow-lg border border-white/10">
        <MenuIcon size={20} />
    </button>

    {/* {mobile overlay} */}
    {
        mobileOpen && <div className="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-40" onClick={()=>setMobileOpen(false)}></div>
    }

   {/* side bar desktop */}
    <aside className="hidden lg:flex flex-col h-full w-65 bg-linear-to-b from-slate-800 to-slate-950 via-slate-900 to-slate-950 text-white shrink-0 border-r border-white/4">
        {sideBarContent}
    </aside>

    {/* side bar mobile */}
    <aside className={`lg:hidden fixed top-0 left-0 h-full w-65 bg-linear-to-b from-slate-800 to-slate-950 via-slate-900 to-slate-950 text-white shrink-0 border-r border-white/4 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'} transition-transform duration-300 z-50 flex flex-col`}>
        {sideBarContent}
    </aside>
    
    </>
  )
}

export default SideBar