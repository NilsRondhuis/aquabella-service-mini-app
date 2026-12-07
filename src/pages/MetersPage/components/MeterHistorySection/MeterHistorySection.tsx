import { Cell } from '../../../../components/UI/Cell'
import { Section } from '../../../../components/UI/Section'
import { formatMonth, formatNumber } from '../../../../lib/format'
import type { MeterHistorySectionProps } from './MeterHistorySection.types'

/** 12-month history (the backend returns newest first) */
export const MeterHistorySection = ({ readings }: MeterHistorySectionProps) => {
  if (!readings.length) return null

  return (
    <Section header="Історія">
      {readings.map((reading) => (
        <Cell
          key={reading.id}
          subtitle={`💡 ${formatNumber(reading.electricity)} кВт·год · 💧 ${formatNumber(reading.water)} м³`}
        >
          {formatMonth(reading.month)}
        </Cell>
      ))}
    </Section>
  )
}
