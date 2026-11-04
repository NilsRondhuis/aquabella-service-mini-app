import type { MachineComponent, MachineStatus } from '../api/types'

type StatusKey = NonNullable<MachineStatus> | 'none'

export const toStatusKey = (status: MachineStatus | undefined): StatusKey => status ?? 'none'

export const MACHINE_STATUS_LABELS: Record<StatusKey, string> = {
  green: 'Норма',
  yellow: 'Є зауваження',
  red: 'Критично',
  none: 'Не перевірявся',
}

/** Дві SIM точки (§6 ТЗ, A2): GSM-модем (зв'язок) і PayPass-термінал (оплата карткою) */
export const SIM_KEYS = ['gsm', 'payPass'] as const
export type SimKey = (typeof SIM_KEYS)[number]

export const SIM_TITLES: Record<SimKey, string> = {
  gsm: 'GSM-модем (зв’язок)',
  payPass: 'PayPass-термінал (оплата карткою)',
}

/** За скільки днів до поповнення SIM підсвічувати — як нагадування в боті */
export const SIM_TOP_UP_WARNING_DAYS = 2

export const COMPONENT_KIND_LABELS: Record<MachineComponent['kind'], string> = {
  membrane: 'Мембрана',
  filter: 'Фільтр',
  pump: 'Насос',
  other: 'Інше',
}

/**
 * Ключі показників мембрани в lastMetrics (§S2 ТЗ). TDS — тільки пермеату (одразу після мембрани):
 * TDS готової води залежить від постфільтрів і для оцінки мембрани не годиться
 */
export const MEMBRANE_METRIC_KEYS = {
  performance: 'membranePerformance',
  tds: 'permeateTds',
} as const

/** Падіння продуктивності або ріст TDS більше ніж на 30% від нової мембрани — підсвічуємо */
export const MEMBRANE_WARNING_RATIO = 0.3

/** Швидкі кнопки періоду сервісу, днів (§6 ТЗ, A2) */
export const SERVICE_PERIOD_QUICK_DAYS = [7, 14, 30, 60] as const
