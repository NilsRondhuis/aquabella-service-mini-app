import type { MachineStatus } from '../../api/types'

export interface StatusDotProps {
  status: MachineStatus | undefined
  /** Показати підпис статусу поруч */
  withLabel?: boolean
}
