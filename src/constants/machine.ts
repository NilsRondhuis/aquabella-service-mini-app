import type { MachineComponent, MachineStatus } from '../api/types'

type StatusKey = NonNullable<MachineStatus> | 'none'

export const toStatusKey = (status: MachineStatus | undefined): StatusKey => status ?? 'none'

export const MACHINE_STATUS_LABELS: Record<StatusKey, string> = {
  green: 'Норма',
  yellow: 'Є зауваження',
  red: 'Критично',
  none: 'Не перевірявся',
}

/** Two SIM cards per site (spec §6, A2): GSM modem (connectivity) and PayPass terminal (card payments) */
export const SIM_KEYS = ['gsm', 'payPass'] as const
export type SimKey = (typeof SIM_KEYS)[number]

export const SIM_TITLES: Record<SimKey, string> = {
  gsm: 'GSM-модем (зв’язок)',
  payPass: 'PayPass-термінал (оплата карткою)',
}

/** How many days before a SIM top-up to highlight it — same as the bot reminder */
export const SIM_TOP_UP_WARNING_DAYS = 2

export const COMPONENT_KIND_LABELS: Record<MachineComponent['kind'], string> = {
  membrane: 'Мембрана',
  filter: 'Фільтр',
  pump: 'Насос',
  other: 'Інше',
}

/**
 * Membrane metric keys in lastMetrics (spec S2). TDS is permeate only (right after the membrane):
 * product-water TDS depends on post-filters and is useless for judging the membrane
 */
export const MEMBRANE_METRIC_KEYS = {
  performance: 'membranePerformance',
  tds: 'permeateTds',
} as const

/** Highlight a performance drop or TDS rise of more than 30% vs. the new membrane */
export const MEMBRANE_WARNING_RATIO = 0.3

/** Quick buttons for the service period, in days (spec §6, A2) */
export const SERVICE_PERIOD_QUICK_DAYS = [7, 14, 30, 60] as const
