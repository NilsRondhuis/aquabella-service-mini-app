import type { MeterReading } from '../../../../api/types'

export interface MeterReadingCardProps {
  reading: MeterReading
  /** true — щойно збережено цим користувачем; false — вже було внесено раніше */
  justSaved: boolean
}
