import type { Role } from '../api/types'

export const ROLES = {
  ADMIN: 'admin',
  SERVICER: 'servicer',
} as const satisfies Record<string, Role>

export const ROLE_LABELS: Record<Role, string> = {
  admin: 'Адміністратор',
  servicer: 'Сервісант',
}
