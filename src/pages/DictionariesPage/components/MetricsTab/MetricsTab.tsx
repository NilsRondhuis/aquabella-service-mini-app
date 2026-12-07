import { useState } from 'react'
import { getErrorText } from '../../../../api/ApiError'
import { useMetricDefinitionsQuery, useUpdateMetricMutation } from '../../../../api/queries/dictionaries'
import type { MetricDefinition } from '../../../../api/types'
import { ErrorState } from '../../../../components/ErrorState'
import { Button } from '../../../../components/UI/Button'
import { Placeholder } from '../../../../components/UI/Placeholder'
import { Section } from '../../../../components/UI/Section'
import { Skeleton } from '../../../../components/UI/Skeleton'
import { METRIC_PRESETS, METRIC_TYPE_LABELS } from '../../../../constants/dictionaries'
import { formatMetricNorm } from '../../../../lib/machine'
import {
  EMPTY_METRIC_FORM,
  fromPreset,
  getReorderPatches,
  sortByOrder,
  type MetricFormValues,
} from '../../dictionaryForm'
import type { DictionaryResult } from '../../DictionariesPage.types'
import { DictionaryRow } from '../DictionaryRow'
import { MetricCreateForm } from '../MetricCreateForm'
import { MetricEditor } from '../MetricEditor'
import type { MetricsTabProps } from './MetricsTab.types'
import styles from './MetricsTab.module.scss'

const METRICS_FOOTER = "Усі показники у звіті необов'язкові. Значення поза нормою підсвічується жовтим, але не блокує звіт"

const describeMetric = (metric: MetricDefinition) => {
  const norm = metric.type === 'number' ? formatMetricNorm(metric) : null
  return [metric.unit, METRIC_TYPE_LABELS[metric.type], norm && `норма ${norm}`].filter(Boolean).join(' · ')
}

/** Metrics: "Key readings" fields in the report, in this order. The normal range shows a yellow warning in the report and on the card */
export const MetricsTab = ({ onResult }: MetricsTabProps) => {
  const { data, error, isPending, refetch } = useMetricDefinitionsQuery()
  const reorder = useUpdateMetricMutation()
  const [expandedId, setExpandedId] = useState<string>()
  const [movingId, setMovingId] = useState<string>()
  // Open create form: from scratch or from a preset
  const [draft, setDraft] = useState<{ id: number; values: MetricFormValues }>()

  if (isPending) return <Skeleton rows={5} />
  if (error) return <ErrorState compact error={error} onRetry={() => refetch()} />

  const metrics = sortByOrder(data)
  const existingKeys = new Set(metrics.map((metric) => metric.key))
  const presets = METRIC_PRESETS.filter((preset) => !existingKeys.has(preset.key))

  const openCreate = (values: MetricFormValues) => {
    setExpandedId(undefined)
    setDraft({ id: Date.now(), values })
  }

  const move = async (id: string, direction: -1 | 1) => {
    setMovingId(id)
    try {
      await Promise.all(
        getReorderPatches(metrics, id, direction).map((patch) =>
          reorder.mutateAsync({ id: patch.id, body: { order: patch.order } }),
        ),
      )
    } catch (moveError) {
      onResult({ variant: 'error', text: getErrorText(moveError) })
    } finally {
      setMovingId(undefined)
    }
  }

  const handleResult = (result: DictionaryResult) => {
    if (result.variant !== 'error') {
      setExpandedId(undefined)
      setDraft(undefined)
    }
    onResult(result)
  }

  return (
    <>
      <Section footer={METRICS_FOOTER}>
        {metrics.length ? (
          metrics.map((metric, index) => (
            <DictionaryRow
              key={metric.id}
              title={metric.label}
              subtitle={describeMetric(metric)}
              isActive={metric.isActive !== false}
              isExpanded={expandedId === metric.id}
              onToggle={() => setExpandedId((current) => (current === metric.id ? undefined : metric.id))}
            >
              <MetricEditor
                metric={metric}
                others={metrics.filter((other) => other.id !== metric.id)}
                isFirst={index === 0}
                isLast={index === metrics.length - 1}
                isMoving={movingId === metric.id}
                onMove={(direction) => move(metric.id, direction)}
                onResult={handleResult}
              />
            </DictionaryRow>
          ))
        ) : (
          <Placeholder compact icon="📭" title="Показників ще немає" description="Додайте типові нижче або свій" />
        )}

        {draft ? (
          <MetricCreateForm
            key={draft.id}
            initialValues={draft.values}
            metrics={metrics}
            onCancel={() => setDraft(undefined)}
            onCreated={handleResult}
          />
        ) : (
          <div className={styles.add}>
            <Button variant="secondary" stretched onClick={() => openCreate(EMPTY_METRIC_FORM)}>
              ➕ Новий показник
            </Button>
          </div>
        )}
      </Section>

      {presets.length > 0 && !draft && (
        <Section
          header="Типові показники"
          footer="З продуктивністю мембрани й TDS пермеату картка автомата порівнює показники нової мембрани"
        >
          {presets.map((preset) => (
            <button
              key={preset.key}
              type="button"
              className={styles.preset}
              onClick={() => openCreate(fromPreset(preset))}
            >
              <span>➕ {preset.label}</span>
              <span className={styles.presetUnit}>{preset.unit}</span>
            </button>
          ))}
        </Section>
      )}
    </>
  )
}
