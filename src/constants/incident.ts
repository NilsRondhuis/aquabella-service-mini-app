import type { IncidentSeverity, IncidentStatus } from '../api/types'

/** Обмеження createIncident з openapi.yaml */
export const INCIDENT_LIMITS = {
  DESCRIPTION: 1000,
  PHOTOS: 10,
} as const

/** Кнопки S5 у порядку показу */
export const INCIDENT_SEVERITIES = ['yellow', 'red'] as const satisfies IncidentSeverity[]

export const INCIDENT_SEVERITY_LABELS: Record<IncidentSeverity, string> = {
  yellow: '🟡 Є зауваження, автомат працює',
  red: '🔴 Критично / не працює',
}

/** Коротко — для списку й деталей */
export const INCIDENT_SEVERITY_SHORT: Record<IncidentSeverity, string> = {
  yellow: 'Є зауваження',
  red: 'Критично',
}

/** Вкладки A8 */
export const INCIDENT_TABS = ['open', 'resolved'] as const satisfies IncidentStatus[]

export const INCIDENT_TAB_LABELS: Record<IncidentStatus, string> = {
  open: 'Відкриті',
  resolved: 'Закриті',
}
