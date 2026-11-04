import { Navigate, Outlet } from 'react-router'
import { ROUTES } from '../../constants/routes'
import { useCurrentUser } from '../../hooks/useCurrentUser'

/** Адмінські екрани сервісант не бачить — редірект на головну */
export const AdminRoute = () => {
  const { isAdmin } = useCurrentUser()

  return isAdmin ? <Outlet /> : <Navigate to={ROUTES.HOME} replace />
}
