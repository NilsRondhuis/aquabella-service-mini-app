import { ToggleSection } from '../../../../components/ToggleSection'
import { Input } from '../../../../components/UI/Input'
import { Placeholder } from '../../../../components/UI/Placeholder'
import { Section } from '../../../../components/UI/Section'
import { Switch } from '../../../../components/UI/Switch'
import { parseDecimal } from '../../../../lib/format'
import { formatMetricNorm, formatMetricValue, isMetricOutOfRange } from '../../../../lib/machine'
import type { MetricsStepProps } from './MetricsStep.types'
import styles from './MetricsStep.module.scss'

const TITLE = 'Важливі показники'

/**
 * Показники міряють не на кожному виїзді, тому блок вмикається перемикачем.
 * Поле на кожен активний показник у порядку order, усі необов'язкові
 */
export const MetricsStep = ({
  metrics,
  values,
  previous,
  errors,
  enabled,
  onEnabledChange,
  onChange,
}: MetricsStepProps) => {
  const previousByKey = new Map(previous.map(({ key, value }) => [key, value]))
  const sorted = [...metrics].sort((a, b) => a.order - b.order)

  // Порожній довідник — показуємо, щоб було видно, що показників ще немає
  if (!sorted.length) {
    return (
      <Section header={TITLE}>
        <Placeholder compact title="Показників у довіднику немає" />
      </Section>
    )
  }

  return (
    <ToggleSection
      title={TITLE}
      description={enabled ? "Заповніть те, що заміряли, — усі поля необов'язкові" : 'Увімкніть, якщо заміряли'}
      checked={enabled}
      onChange={onEnabledChange}
    >
      <div className={styles.fields}>
        {sorted.map((metric) => {
          const value = values[metric.key]
          const previousValue = previousByKey.get(metric.key)
          const previousText =
            previousValue !== undefined ? `Попереднє: ${formatMetricValue(previousValue, metric.unit)}` : undefined
          const label = metric.label

          if (metric.type === 'bool') {
            return (
              <Switch
                key={metric.key}
                label={label}
                description={previousText}
                checked={value === true}
                onChange={(checked) => onChange(metric.key, checked)}
              />
            )
          }

          const text = typeof value === 'string' ? value : ''
          const number = metric.type === 'number' ? parseDecimal(text) : null
          const norm = formatMetricNorm(metric)
          // Поза нормою — жовте попередження, не блокує (§5 ТЗ)
          const warning =
            number !== null && isMetricOutOfRange(number, metric) ? `⚠️ Поза нормою (${norm})` : undefined

          return (
            <Input
              key={metric.key}
              label={label}
              suffix={metric.unit || undefined}
              inputMode={metric.type === 'number' ? 'decimal' : 'text'}
              autoComplete="off"
              enterKeyHint="next"
              value={text}
              onChange={(event) => onChange(metric.key, event.target.value)}
              error={text.trim() ? errors[`metrics.${metric.key}`] : undefined}
              warning={warning}
              hint={[previousText, norm && `норма ${norm}`].filter(Boolean).join(' · ') || undefined}
            />
          )
        })}
      </div>
    </ToggleSection>
  )
}
