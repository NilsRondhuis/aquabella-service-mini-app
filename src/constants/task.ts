import type { Task, TaskStatus } from '../api/types'

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  open: 'Відкрита',
  claimed: 'В роботі',
  done: 'Виконана',
  cancelled: 'Скасована',
}

export const TASK_TYPE_LABELS: Record<Task['type'], string> = {
  planned: 'Планове обслуговування',
  incident: 'Проблема',
  followup: 'Повторне (доробити)',
}

/** Statuses for which the deadline still matters and admin actions are available */
export const ACTIVE_TASK_STATUSES: TaskStatus[] = ['open', 'claimed']

/** A6 tabs in display order; the first two have counters from /api/tasks/counts */
export const TASK_TABS = ['open', 'claimed', 'done', 'cancelled'] as const satisfies TaskStatus[]

export const TASK_TAB_LABELS: Record<TaskStatus, string> = {
  open: 'Відкриті',
  claimed: 'В роботі',
  done: 'Виконані',
  cancelled: 'Скасовані',
}

/** Show search in the A7 work list when there are more work types than this */
export const WORK_SEARCH_FROM = 8

/** TaskCreate limits from openapi.yaml */
export const TASK_LIMITS = {
  NOTE_MAX_LENGTH: 1000,
  PRICE_MAX: 100_000,
} as const

/** Items from the previous servicer's recommendations (machine.nextVisitPlan) the admin can add to a task */
export const ADVICE_KEYS = ['works', 'watchMetrics', 'materials', 'comment'] as const
export type AdviceKey = (typeof ADVICE_KEYS)[number]

export const ADVICE_LABELS: Record<AdviceKey, string> = {
  works: 'Роботи',
  watchMetrics: 'Звернути увагу',
  materials: 'Матеріали / запчастини',
  comment: 'Коментар',
}
