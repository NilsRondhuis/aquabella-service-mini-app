import type { UserStatus } from '../api/types'

/** Вкладки A3 у порядку показу: три статуси користувачів і «Роботи за місяць» */
export const USER_TABS = ['pending', 'active', 'blocked', 'stats'] as const

export type UserTab = (typeof USER_TABS)[number]

export const USER_TAB_LABELS: Record<UserTab, string> = {
  pending: 'Заявки',
  active: 'Активні',
  blocked: 'Заблоковані',
  // Коротко: чотири вкладки мають влазити на вузький телефон. Усередині — «Роботи за місяць»
  stats: 'Статистика',
}

export const USERS_EMPTY_TEXT: Record<UserStatus, string> = {
  pending: 'Нових заявок немає',
  active: 'Активних користувачів немає',
  blocked: 'Заблокованих немає',
}
