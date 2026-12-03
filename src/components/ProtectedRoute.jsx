import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { Spinner } from './ui'

/** Waits for Firebase to restore the session, then lets the user in or redirects to /login. */
export default function ProtectedRoute() {
  const { user, initialized } = useSelector((s) => s.auth)
  const location = useLocation()
  if (!initialized) return <Spinner label="Проверяем сессию…" />
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  return <Outlet />
}
