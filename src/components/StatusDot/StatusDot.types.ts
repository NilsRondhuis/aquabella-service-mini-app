import type { MachineStatus } from '../../api/types'

export interface StatusDotProps {
  status: MachineStatus | undefined
  /** Show the status label next to it */
  withLabel?: boolean
}
