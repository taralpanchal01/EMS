import axios from "axios"

const api = axios.create({
    baseURL: (import.meta.env.VITE_BASE_URL || "http://localhost:5000") + "/api",
})

api.interceptors.request.use((config) => {
    const token = localStorage.getItem("token")
    if (token) {
        config.headers.Authorization = `Bearer ${token}`
    }
    return config
})

// Notified when the session ends, so the app can clear its state instead of
// leaving the user on a screen whose every request now fails.
let onUnauthorized = null
export const setUnauthorizedHandler = (handler) => {
    onUnauthorized = handler
}

api.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error.response?.status
        const isLoginRequest = error.config?.url?.includes("/auth/login")

        // A failed login is a bad password, not an expired session, so it must
        // not trigger a logout redirect.
        if (status === 401 && !isLoginRequest) {
            localStorage.removeItem("token")
            if (onUnauthorized) onUnauthorized()
        }
        return Promise.reject(error)
    }
)

export default api
