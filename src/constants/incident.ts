import type { IncidentSeverity, IncidentStatus } from '../api/types'

/** createIncident limits from openapi.yaml */
export const INCIDENT_LIMITS = {
  DESCRIPTION: 1000,
  PHOTOS: 10,
} as const

/** S5 buttons in display order */
export const INCIDENT_SEVERITIES = ['yellow', 'red'] as const satisfies IncidentSeverity[]

export const INCIDENT_SEVERITY_LABELS: Record<IncidentSeverity, string> = {
  yellow: '🟡 Є зауваження, автомат працює',
  red: '🔴 Критично / не працює',
}

/** Short form — for the list and details */
export const INCIDENT_SEVERITY_SHORT: Record<IncidentSeverity, string> = {
  yellow: 'Є зауваження',
  red: 'Критично',
}

/** A8 tabs */
export const INCIDENT_TABS = ['open', 'resolved'] as const satisfies IncidentStatus[]

export const INCIDENT_TAB_LABELS: Record<IncidentStatus, string> = {
  open: 'Відкриті',
  resolved: 'Закриті',
}
