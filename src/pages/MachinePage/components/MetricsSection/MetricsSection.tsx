import { useDictionaryMaps } from '../../../../api/queries/dictionaries'
import { Cell } from '../../../../components/UI/Cell'
import { Placeholder } from '../../../../components/UI/Placeholder'
import { Section } from '../../../../components/UI/Section'
import { cn } from '../../../../lib/cn'
import { formatMetricNorm, formatMetricValue, isMetricOutOfRange } from '../../../../lib/machine'
import type { MachineSectionProps } from '../../MachinePage.types'
import styles from './MetricsSection.module.scss'

/** Latest metrics; labels, units and ranges come from the dictionary by key */
export const MetricsSection = ({ machine }: MachineSectionProps) => {
  const { metrics } = useDictionaryMaps()

  // In dictionary order; keys no longer among the active ones go last
  const values = [...machine.lastMetrics].sort(
    (a, b) => (metrics.get(a.key)?.order ?? Infinity) - (metrics.get(b.key)?.order ?? Infinity),
  )

  return (
    <Section header="Попередній запис важливих показників">
      {values.length ? (
        values.map(({ key, value }) => {
          const definition = metrics.get(key)
          const outOfRange = isMetricOutOfRange(value, definition)
          const norm = definition && formatMetricNorm(definition)

          return (
            <Cell
              key={key}
              subtitle={norm ? `норма ${norm}` : undefined}
              after={
                <span className={cn(styles.value, outOfRange && styles.outOfRange)}>
                  {outOfRange && '⚠️ '}
                  {formatMetricValue(value, definition?.unit)}
                </span>
              }
            >
              {definition?.label ?? key}
            </Cell>
          )
        })
      ) : (
        // A report may have no metrics (e.g. the metrics dictionary is empty)
        <Placeholder
          compact
          title={machine.lastService?.at ? 'В останньому звіті показників немає' : 'Звітів ще не було'}
        />
      )}
    </Section>
  )
}
