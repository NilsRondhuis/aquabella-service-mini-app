import { Cell } from '../../../../components/UI/Cell'
import { Section } from '../../../../components/UI/Section'
import { COMPONENT_KIND_LABELS } from '../../../../constants/machine'
import { cn } from '../../../../lib/cn'
import { daysSince, formatDate, pluralDays } from '../../../../lib/format'
import { getComponentReplacement, getMembraneState } from '../../../../lib/machine'
import type { MachineSectionProps } from '../../MachinePage.types'
import styles from './ComponentsSection.module.scss'

/** Витратні матеріали: днів з заміни і коли міняти. У мембрани — ще стан проти показників нової */
export const ComponentsSection = ({ machine: { components, lastMetrics } }: MachineSectionProps) => {
  if (!components.length) return null

  return (
    <Section header="Компоненти">
      {components.map((component, index) => {
        const replacement = getComponentReplacement(component)
        const installed = component.installedAt
          ? `встановлено ${formatDate(component.installedAt)} (${pluralDays(daysSince(component.installedAt))} тому)`
          : null
        const membraneState = component.kind === 'membrane' ? getMembraneState(component, lastMetrics) : null

        return (
          <Cell
            key={component.id ?? index}
            subtitle={
              <>
                {[COMPONENT_KIND_LABELS[component.kind], installed].filter(Boolean).join(' · ')}
                {membraneState && (
                  <span className={cn(styles.membrane, membraneState.isWarning && styles.warning)}>
                    {membraneState.isWarning && '🟡 '}
                    {membraneState.text}
                  </span>
                )}
              </>
            }
            after={
              replacement && (
                <span className={cn(styles.replacement, replacement.isOverdue && styles.overdue)}>
                  {replacement.text}
                </span>
              )
            }
          >
            {component.name}
          </Cell>
        )
      })}
    </Section>
  )
}
