import { Loader2 } from 'lucide-react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

/**
 * Route guard for all authenticated inner portal pages.
 * Redirects unauthenticated visitors to /login and preserves their intended destination.
 */
function ProtectedRoute({ children }) {
  const { accessToken, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F5F7F4] flex flex-col items-center justify-center gap-3 px-4 text-[#17231B]">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#DCFCE7] text-[#166534] shadow-xs">
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
        </span>
        <p className="text-sm font-semibold text-[#17231B]/80">
          Verifying your session...
        </p>
      </div>
    )
  }

  if (!accessToken) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location, authRequired: true }}
      />
    )
  }

  return children ?? <Outlet />
}

export default ProtectedRoute
