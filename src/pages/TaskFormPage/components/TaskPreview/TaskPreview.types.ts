import type { MachineDetails } from '../../../../api/types'
import type { ResolvedTaskForm } from '../../taskForm'

export interface TaskPreviewProps {
  values: ResolvedTaskForm
  machine: MachineDetails
}
