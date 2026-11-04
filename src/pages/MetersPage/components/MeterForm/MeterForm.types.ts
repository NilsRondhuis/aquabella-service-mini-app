import type { MeterReading } from '../../../../api/types'

export interface MeterFormProps {
  machineId: string
  /** Останнє показання за минулі місяці — підказка під полями */
  previous: MeterReading | undefined
  onSaved: (reading: MeterReading) => void
}
