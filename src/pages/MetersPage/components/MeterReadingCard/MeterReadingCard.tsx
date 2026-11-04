import { Cell } from '../../../../components/UI/Cell'
import { Section } from '../../../../components/UI/Section'
import { formatDateTime, formatMonth, formatNumber } from '../../../../lib/format'
import type { MeterReadingCardProps } from './MeterReadingCard.types'

/** Внесені показання за поточний місяць — замість форми (409 або щойно збережено) */
export const MeterReadingCard = ({ reading, justSaved }: MeterReadingCardProps) => (
  <Section
    header={justSaved ? '✅ Показання збережено' : `Показання за ${formatMonth(reading.month)} уже внесено`}
    footer={`Вніс ${reading.recordedByName}, ${formatDateTime(reading.createdAt)}. Виправити може адміністратор`}
  >
    <Cell after={`${formatNumber(reading.electricity)} кВт·год`}>💡 Світло</Cell>
    <Cell after={`${formatNumber(reading.water)} м³`}>💧 Вода</Cell>
  </Section>
)
