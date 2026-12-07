import type { Incident } from '../../api/types'

export interface TaskFormProps {
  /** The task is created for an incident (?incidentId=) */
  incident?: Incident
  /** There was an incidentId, but the incident failed to load */
  incidentFailed: boolean
}
