import type { MeterReading } from '../../../../api/types'

export interface MeterReadingCardProps {
  reading: MeterReading
  /** true — just saved by this user; false — entered earlier */
  justSaved: boolean
}
