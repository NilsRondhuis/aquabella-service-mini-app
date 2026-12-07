import { ToggleSection } from '../../../../components/ToggleSection'
import { Checkbox } from '../../../../components/UI/Checkbox'
import { Input } from '../../../../components/UI/Input'
import { Section } from '../../../../components/UI/Section'
import { Textarea } from '../../../../components/UI/Textarea'
import { getToday } from '../../../../lib/format'
import { REPORT_LIMITS } from '../../reportForm'
import type { NextVisitStepProps } from './NextVisitStep.types'
import styles from './NextVisitStep.module.scss'

const toggle = (list: string[], key: string, checked: boolean) =>
  checked ? [...list, key] : list.filter((item) => item !== key)

/** Step 5: plan for the next servicer — appears on the machine card under "For this visit" */
export const NextVisitStep = ({
  value,
  metrics,
  errors,
  watchMetricsEnabled,
  onWatchMetricsEnabledChange,
  onChange,
}: NextVisitStepProps) => (
  <>
    <Section header="Наступний візит">
      <div className={styles.fields}>
        <Input
          label="Дата наступного обслуговування"
          type="date"
          min={getToday()}
          value={value.date}
          onChange={(event) => onChange({ date: event.target.value })}
          error={errors['nextVisit.date']}
          hint="За замовчуванням — за періодом сервісу автомата"
        />
        <Textarea
          label="Роботи на наступний раз"
          placeholder="Що зробити наступного разу: напр. замінити кран видачі, підтягнути фітинг"
          maxLength={REPORT_LIMITS.NEXT_WORKS}
          value={value.works}
          onChange={(event) => onChange({ works: event.target.value })}
          error={errors['nextVisit.works']}
        />
        <Input
          label="Матеріали / запчастини"
          placeholder="напр. Картридж ВВ20РР ×2"
          maxLength={REPORT_LIMITS.MATERIALS}
          value={value.materials}
          onChange={(event) => onChange({ materials: event.target.value })}
          error={errors['nextVisit.materials']}
        />
        <Textarea
          label="Коментар наступному сервісанту"
          maxLength={REPORT_LIMITS.COMMENT}
          value={value.comment}
          onChange={(event) => onChange({ comment: event.target.value })}
          error={errors['nextVisit.comment']}
        />
      </div>
    </Section>

    {metrics.length > 0 && (
      <ToggleSection
        title="На які показники звернути увагу"
        description={watchMetricsEnabled ? undefined : 'Увімкніть, якщо є що підказати наступному сервісанту'}
        checked={watchMetricsEnabled}
        onChange={onWatchMetricsEnabledChange}
      >
        {metrics.map((metric) => (
          <Checkbox
            key={metric.key}
            label={metric.label}
            checked={value.watchMetrics.includes(metric.key)}
            onChange={(checked) => onChange({ watchMetrics: toggle(value.watchMetrics, metric.key, checked) })}
          />
        ))}
      </ToggleSection>
    )}
  </>
)
