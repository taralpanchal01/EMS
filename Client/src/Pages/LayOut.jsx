import { Navigate, Outlet, useLocation } from "react-router-dom"
import SideBar from "../components/SideBar"
import { useAuth } from "../context/auth.context"
import Loading from "../components/Loading"

// Pages only one role may open. Without this an employee could type /employees
// and load the admin page, which then fired a request that 403'd — a broken
// screen instead of a redirect.
const ROLE_ONLY_ROUTES = {
  "/employees": "ADMIN",
  "/attendance": "EMPLOYEE",
}

const LayOut = () => {
  const { user, loading } = useAuth()
  const { pathname } = useLocation()

  if (loading) return <Loading />
  if (!user) return <Navigate to="/login" replace />

  const requiredRole = ROLE_ONLY_ROUTES[pathname]
  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to="/dashboard" replace />
  }

  return (
    <div className="flex h-screen app-shell">
      <SideBar />
      <main className="flex-1 overflow-y-auto">
        <div className="p-4 pt-16 sm:p-6 sm:pt-6 lg:p-8 max-w-400 mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

export default LayOut
