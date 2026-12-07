import { Navigate, Outlet } from 'react-router'
import { ROUTES } from '../../constants/routes'
import { useCurrentUser } from '../../hooks/useCurrentUser'

/** Servicers cannot see admin screens — redirect to home */
export const AdminRoute = () => {
  const { isAdmin } = useCurrentUser()

  return isAdmin ? <Outlet /> : <Navigate to={ROUTES.HOME} replace />
}
