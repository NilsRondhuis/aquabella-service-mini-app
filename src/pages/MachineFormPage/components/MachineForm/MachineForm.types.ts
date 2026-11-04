import type { MachineDetails } from '../../../../api/types'

export interface MachineFormProps {
  /** Є — редагування цього автомата; немає — створення */
  machine?: MachineDetails
}
