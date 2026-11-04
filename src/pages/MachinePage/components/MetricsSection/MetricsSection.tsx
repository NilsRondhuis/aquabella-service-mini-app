import { useDictionaryMaps } from '../../../../api/queries/dictionaries'
import { Cell } from '../../../../components/UI/Cell'
import { Placeholder } from '../../../../components/UI/Placeholder'
import { Section } from '../../../../components/UI/Section'
import { cn } from '../../../../lib/cn'
import { formatMetricNorm, formatMetricValue, isMetricOutOfRange } from '../../../../lib/machine'
import type { MachineSectionProps } from '../../MachinePage.types'
import styles from './MetricsSection.module.scss'

/** Останні показники; назви, одиниці й норми — з довідника за key */
export const MetricsSection = ({ machine }: MachineSectionProps) => {
  const { metrics } = useDictionaryMaps()

  // У порядку довідника; ключі, яких уже немає серед активних, — у кінці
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
        // Звіт міг бути без показників (напр. довідник показників порожній)
        <Placeholder
          compact
          title={machine.lastService?.at ? 'В останньому звіті показників немає' : 'Звітів ще не було'}
        />
      )}
    </Section>
  )
}
