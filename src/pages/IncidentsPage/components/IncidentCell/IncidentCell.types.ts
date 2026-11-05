import type { Incident } from '../../../../api/types'

export interface IncidentCellProps {
  incident: Incident
  onClick: () => void
}
