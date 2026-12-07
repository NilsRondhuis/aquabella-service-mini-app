import { useDictionaryMaps } from '../../../../api/queries/dictionaries'
import { InfoRow } from '../../../../components/UI/InfoRow'
import { Section } from '../../../../components/UI/Section'
import type { MachineSectionProps } from '../../MachinePage.types'

/** "For this visit" — what the previous servicer handed over. Highlighted: this is the work for now */
export const VisitPlanSection = ({ machine }: MachineSectionProps) => {
  const { metrics } = useDictionaryMaps()
  // works — free text from the previous servicer; InfoRow preserves line breaks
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
