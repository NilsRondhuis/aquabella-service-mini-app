import { InfoRow } from '../../../../components/UI/InfoRow'
import { Section } from '../../../../components/UI/Section'
import { formatDate } from '../../../../lib/format'
import type { MachineSectionProps } from '../../MachinePage.types'

/** Останній сервіс: дата, виконавець, роботи. Немає звітів — секції немає */
export const LastServiceSection = ({ machine: { lastService } }: MachineSectionProps) => {
  if (!lastService?.at) return null

  return (
    <Section header="Останній сервіс">
      <InfoRow label="Дата">{formatDate(lastService.at)}</InfoRow>
      {lastService.byName && <InfoRow label="Виконавець">{lastService.byName}</InfoRow>}
      {lastService.worksSummary && <InfoRow label="Роботи">{lastService.worksSummary}</InfoRow>}
    </Section>
  )
}
