import type { IncidentCreate, IncidentSeverity, Photo } from '../../api/types'
import { INCIDENT_LIMITS } from '../../constants/incident'

export interface IncidentFormValues {
  /** null — not chosen yet: the servicer picks the severity deliberately */
  severity: IncidentSeverity | null
  description: string
  photos: Photo[]
}

export type IncidentErrors = Partial<Record<'severity' | 'description', string>>

export const EMPTY_INCIDENT_FORM: IncidentFormValues = { severity: null, description: '', photos: [] }

export const validateIncidentForm = ({ severity, description }: IncidentFormValues): IncidentErrors => {
  const errors: IncidentErrors = {}
  if (!severity) errors.severity = 'Виберіть, наскільки серйозно'
  if (!description.trim()) errors.description = 'Опишіть, що сталося'
  else if (description.trim().length > INCIDENT_LIMITS.DESCRIPTION) {
    errors.description = `До ${INCIDENT_LIMITS.DESCRIPTION} символів`
  }
  return errors
}

export const isIncidentFormDirty = ({ severity, description, photos }: IncidentFormValues) =>
  Boolean(severity || description.trim() || photos.length)

/** POST /api/incidents body. Call after successful validation */
export const toIncidentCreateBody = (machineId: string, values: IncidentFormValues): IncidentCreate => ({
  machineId,
  severity: values.severity ?? 'yellow',
  description: values.description.trim(),
  ...(values.photos.length && { photoIds: values.photos.map((photo) => photo.id) }),
})
