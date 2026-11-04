import { Cell } from '../../../../components/UI/Cell'
import { Placeholder } from '../../../../components/UI/Placeholder'
import { Section } from '../../../../components/UI/Section'
import { formatMonth, formatNumber } from '../../../../lib/format'
import type { MachineSectionProps } from '../../MachinePage.types'

/** Останні показання лічильників */
export const MeterSummarySection = ({ machine: { lastMeterReading } }: MachineSectionProps) => (
  <Section header={lastMeterReading ? `Лічильники · ${formatMonth(lastMeterReading.month)}` : 'Лічильники'}>
    {lastMeterReading ? (
      <>
        <Cell after={`${formatNumber(lastMeterReading.electricity)} кВт·год`}>💡 Світло</Cell>
        <Cell after={`${formatNumber(lastMeterReading.water)} м³`}>💧 Вода</Cell>
      </>
    ) : (
      <Placeholder compact title="Показань ще немає" />
    )}
  </Section>
)
