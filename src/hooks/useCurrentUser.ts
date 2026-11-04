import { createContext, useContext } from 'react'
import type { User } from '../api/types'
import { ROLES } from '../constants/roles'

export const CurrentUserContext = createContext<User | null>(null)

/** Поточний користувач. Доступний усередині AuthGate — там він уже завантажений */
export const useCurrentUser = () => {
  const user = useContext(CurrentUserContext)
  if (!user) throw new Error('useCurrentUser must be used inside AuthGate')

  return { user, isAdmin: user.role === ROLES.ADMIN }
}
