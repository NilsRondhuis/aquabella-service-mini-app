import type { MeterReading } from '../../../../api/types'

export interface MeterFormProps {
  machineId: string
  /** Latest reading from previous months — hint under the fields */
  previous: MeterReading | undefined
  onSaved: (reading: MeterReading) => void
}
