import { useState } from 'react'
import { getErrorText } from '../../../../api/ApiError'
import { useUpdateMetricMutation } from '../../../../api/queries/dictionaries'
import { Button } from '../../../../components/UI/Button'
import { haptic } from '../../../../lib/telegram'
import { fromMetric, toMetricUpdateBody, validateMetricForm, type DictionaryErrors } from '../../dictionaryForm'
import type { DictionaryResult } from '../../DictionariesPage.types'
import { MetricFields } from '../MetricFields'
import { RowActions } from '../RowActions'
import type { MetricEditorProps } from './MetricEditor.types'

/** Редагування показника. Видалення немає — тільки вимкнення: ключ уже є в історії звітів */
export const MetricEditor = ({ metric, others, isFirst, isLast, isMoving, onMove, onResult }: MetricEditorProps) => {
  const [values, setValues] = useState(() => fromMetric(metric))
  const [errors, setErrors] = useState<DictionaryErrors>({})
  const update = useUpdateMetricMutation()
  const isActive = metric.isActive !== false
  const isBusy = update.isPending || isMoving
  const body = toMetricUpdateBody(metric, values)

  const report = (result: DictionaryResult) => {
    if (result.variant === 'error') haptic.error()
    else haptic.success()
    onResult(result)
  }

  const save = async () => {
    const nextErrors = validateMetricForm(values, { isCreate: false, others })
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length || !body) return

    try {
      await update.mutateAsync({ id: metric.id, body })
      report({ variant: 'success', text: `✅ Показник «${values.label.trim()}» збережено` })
    } catch (saveError) {
      report({ variant: 'error', text: getErrorText(saveError) })
    }
  }

  const toggleActive = async () => {
    try {
      await update.mutateAsync({ id: metric.id, body: { isActive: !isActive } })
      report({
        variant: 'success',
        text: isActive
          ? `⏸ «${metric.label}» вимкнено — у нових звітах його не буде, історія лишиться`
          : `▶️ «${metric.label}» знову у звітах`,
      })
    } catch (toggleError) {
      report({ variant: 'error', text: getErrorText(toggleError) })
    }
  }

  return (
    <>
      <MetricFields
        values={values}
        errors={errors}
        isCreate={false}
        onChange={(patch) => {
          setValues((current) => ({ ...current, ...patch }))
          setErrors({})
        }}
      />
      {body && (
        <Button loading={update.isPending} disabled={isBusy} onClick={save}>
          Зберегти зміни
        </Button>
      )}
      <RowActions
        isFirst={isFirst}
        isLast={isLast}
        isActive={isActive}
        isBusy={isBusy}
        onMove={onMove}
        onToggleActive={toggleActive}
      />
    </>
  )
}
