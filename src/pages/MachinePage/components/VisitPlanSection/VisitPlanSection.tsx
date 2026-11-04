import { useDictionaryMaps } from '../../../../api/queries/dictionaries'
import { InfoRow } from '../../../../components/UI/InfoRow'
import { Section } from '../../../../components/UI/Section'
import type { MachineSectionProps } from '../../MachinePage.types'

/** «На цей візит» — що передав попередній сервісант. Виділено: це робота на зараз */
export const VisitPlanSection = ({ machine }: MachineSectionProps) => {
  const { metrics } = useDictionaryMaps()
  // works — вільний текст попереднього сервісанта; InfoRow зберігає переноси рядків
  const { works, watchMetrics = [], materials, comment } = machine.nextVisitPlan

  if (!works && !watchMetrics.length && !materials && !comment) return null

  return (
    <Section header="📋 На наступний візит" accent>
      {works && <InfoRow label="Роботи">{works}</InfoRow>}
      {watchMetrics.length > 0 && (
        <InfoRow label="Звернути увагу">
          {watchMetrics.map((key) => metrics.get(key)?.label ?? key).join(', ')}
        </InfoRow>
      )}
      {materials && <InfoRow label="Матеріали">{materials}</InfoRow>}
      {comment && <InfoRow label="Коментар">{comment}</InfoRow>}
    </Section>
  )
}
