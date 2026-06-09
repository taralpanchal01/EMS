import { useState, createContext, useEffect, useContext } from "react";
import api from "../api/axios";

const authContext = createContext(null)

export function AuthProvider({ children }) {

    const [user, setUser] = useState(null)
    const [token, setToken] = useState(localStorage.getItem("token") || null)
    const [loading, setLoading] = useState(true)

    const refresh = async()=>{
        const storedToken = localStorage.getItem("token")
        if(!storedToken){
            setUser(null)
            setToken(null)
            setLoading(false)
            return 
        }
        try {
            const {data} = await api.get("/auth/session")
            setUser(data.user)
        } catch (error) {
            localStorage.removeItem("token")
            setToken(null)
            setUser(null)
        }finally{
            setLoading(false)
        }
    }

    useEffect(()=>{
        refresh()
    },[])

    const login = async({email,password,role_type}) =>{
        const {data} = await api.post("/auth/login",{email,password,role_type})
        localStorage.setItem("token",data.token)
        setToken(data.token)
        setUser(data.user)
        return data.user;
    }

    const logout = () =>{
        localStorage.removeItem("token")
        setToken(null)
        setUser(null)
    }

    const value={user,token,loading,login,logout,refresh}
    return (
        <authContext.Provider value={value}>
            {children}
        </authContext.Provider>
    )
}


export function useAuth() { 
    const ctx = useContext(authContext)
    if(!ctx){
        throw new Error("useAuth must be used with in AuthProvider")
    }
    return ctx
}