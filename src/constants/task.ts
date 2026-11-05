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

/** Статуси, для яких дедлайн ще актуальний і доступні дії адміна */
export const ACTIVE_TASK_STATUSES: TaskStatus[] = ['open', 'claimed']

/** Вкладки A6 у порядку показу; перші дві — з лічильниками /api/tasks/counts */
export const TASK_TABS = ['open', 'claimed', 'done', 'cancelled'] as const satisfies TaskStatus[]

export const TASK_TAB_LABELS: Record<TaskStatus, string> = {
  open: 'Відкриті',
  claimed: 'В роботі',
  done: 'Виконані',
  cancelled: 'Скасовані',
}

/** Пошук у списку робіт A7 — коли робіт більше за це число */
export const WORK_SEARCH_FROM = 8

/** Обмеження TaskCreate з openapi.yaml */
export const TASK_LIMITS = {
  NOTE_MAX_LENGTH: 1000,
  PRICE_MAX: 100_000,
} as const

/** Пункти рекомендацій попереднього сервісанта (machine.nextVisitPlan), які адмін може додати в задачу */
export const ADVICE_KEYS = ['works', 'watchMetrics', 'materials', 'comment'] as const
export type AdviceKey = (typeof ADVICE_KEYS)[number]

export const ADVICE_LABELS: Record<AdviceKey, string> = {
  works: 'Роботи',
  watchMetrics: 'Звернути увагу',
  materials: 'Матеріали / запчастини',
  comment: 'Коментар',
}
