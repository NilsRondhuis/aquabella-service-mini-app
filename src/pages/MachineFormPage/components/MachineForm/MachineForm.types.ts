import type { MachineDetails } from '../../../../api/types'

export interface MachineFormProps {
  /** Present — editing this machine; absent — creating */
  machine?: MachineDetails
}
