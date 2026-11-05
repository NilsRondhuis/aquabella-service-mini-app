import type { Incident } from '../../api/types'

export interface TaskFormProps {
  /** Задачу створюють по проблемі (?incidentId=) */
  incident?: Incident
  /** incidentId був, але проблему не отримали */
  incidentFailed: boolean
}
