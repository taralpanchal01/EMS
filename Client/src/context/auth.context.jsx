import { useState, createContext, useEffect, useContext, useCallback } from "react";
import api, { setUnauthorizedHandler } from "../api/axios";

const authContext = createContext(null)

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null)
    const [token, setToken] = useState(() => localStorage.getItem("token"))
    const [loading, setLoading] = useState(true)

    const clearSession = useCallback(() => {
        localStorage.removeItem("token")
        setToken(null)
        setUser(null)
    }, [])

    const refresh = useCallback(async () => {
        const storedToken = localStorage.getItem("token")
        if (!storedToken) {
            clearSession()
            setLoading(false)
            return
        }
        try {
            const { data } = await api.get("/auth/session")
            setUser(data.user)
            setToken(storedToken)
        } catch {
            clearSession()
        } finally {
            setLoading(false)
        }
    }, [clearSession])

    useEffect(() => {
        // Any 401 from anywhere in the app drops us back to a logged-out state.
        setUnauthorizedHandler(clearSession)
        // eslint-disable-next-line react-hooks/set-state-in-effect -- async session probe; state is set after await
        refresh()
        return () => setUnauthorizedHandler(null)
    }, [clearSession, refresh])

    const login = async ({ email, password, role_type }) => {
        const { data } = await api.post("/auth/login", { email, password, role_type })
        localStorage.setItem("token", data.token)
        setToken(data.token)
        setUser(data.user)
        return data.user
    }

    const logout = useCallback(() => {
        clearSession()
    }, [clearSession])

    const value = { user, token, loading, login, logout, refresh }
    return (
        <authContext.Provider value={value}>
            {children}
        </authContext.Provider>
    )
}

// eslint-disable-next-line react-refresh/only-export-components -- hook ships with its provider
export function useAuth() {
    const ctx = useContext(authContext)
    if (!ctx) {
        throw new Error("useAuth must be used within an AuthProvider")
    }
    return ctx
}
