import { InfoRow } from '../../../../components/UI/InfoRow'
import { Section } from '../../../../components/UI/Section'
import { formatNumber } from '../../../../lib/format'
import type { MachineSectionProps } from '../../MachinePage.types'

/** Finances — the backend returns them to admins only */
export const FinanceSection = ({ machine: { finance } }: MachineSectionProps) => {
  if (!finance) return null
  const { rent, waterTariff, electricityTariff, note } = finance
  if (rent === undefined && waterTariff === undefined && electricityTariff === undefined && !note) return null

  return (
    <Section header="Фінанси">
      {rent !== undefined && <InfoRow label="Оренда">{formatNumber(rent)} грн/міс</InfoRow>}
      {waterTariff !== undefined && <InfoRow label="Тариф на воду">{formatNumber(waterTariff)} грн/м³</InfoRow>}
      {electricityTariff !== undefined && (
        <InfoRow label="Тариф на світло">{formatNumber(electricityTariff)} грн/кВт·год</InfoRow>
      )}
      {note && <InfoRow label="Примітка">{note}</InfoRow>}
    </Section>
  )
}
