import type { UserStatus } from '../api/types'

/** A3 tabs in display order: three user statuses and "Monthly work" */
export const USER_TABS = ['pending', 'active', 'blocked', 'stats'] as const

export type UserTab = (typeof USER_TABS)[number]

export const USER_TAB_LABELS: Record<UserTab, string> = {
  pending: 'Заявки',
  active: 'Активні',
  blocked: 'Заблоковані',
  // Short labels: four tabs must fit on a narrow phone. The screen itself says "Monthly work"
  stats: 'Статистика',
}

export const USERS_EMPTY_TEXT: Record<UserStatus, string> = {
  pending: 'Нових заявок немає',
  active: 'Активних користувачів немає',
  blocked: 'Заблокованих немає',
}
