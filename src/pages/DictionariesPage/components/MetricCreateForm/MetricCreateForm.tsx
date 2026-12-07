import { useState, type FormEvent } from 'react'
import { getErrorText, isApiError } from '../../../../api/ApiError'
import { useCreateMetricMutation } from '../../../../api/queries/dictionaries'
import { Button } from '../../../../components/UI/Button'
import { toDictionaryKey } from '../../../../lib/dictionaryKey'
import { haptic } from '../../../../lib/telegram'
import { getNextOrder, toMetricCreateBody, validateMetricForm, type DictionaryErrors } from '../../dictionaryForm'
import { MetricFields } from '../MetricFields'
import type { MetricCreateFormProps } from './MetricCreateForm.types'
import styles from './MetricCreateForm.module.scss'

/** New metric. The key is suggested from the label until the admin types their own */
export const MetricCreateForm = ({ initialValues, metrics, onCancel, onCreated }: MetricCreateFormProps) => {
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState<DictionaryErrors>({})
  const [submitError, setSubmitError] = useState<string>()
  // Do not overwrite a preset key or one typed by hand
  const [isKeyTouched, setIsKeyTouched] = useState(Boolean(initialValues.key))
  const mutation = useCreateMetricMutation()

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    const nextErrors = validateMetricForm(values, { isCreate: true, others: metrics })
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return haptic.error()

    try {
      const metric = await mutation.mutateAsync(toMetricCreateBody(values, getNextOrder(metrics)))
      haptic.success()
      onCreated({ variant: 'success', text: `✅ Додано показник «${metric.label}» — він уже є у формі звіту` })
    } catch (createError) {
      haptic.error()
      if (isApiError(createError, 409)) return setErrors({ key: 'Такий ключ уже є' })
      setSubmitError(getErrorText(createError))
    }
  }

  return (
    <form className={styles.form} onSubmit={submit}>
      <p className={styles.title}>Новий показник</p>
      <MetricFields
        values={values}
        errors={errors}
        isCreate
        onChange={(patch) => {
          if (patch.key !== undefined) setIsKeyTouched(true)
          setValues((current) => ({
            ...current,
            ...patch,
            ...(patch.label !== undefined && !isKeyTouched && { key: toDictionaryKey(patch.label) }),
          }))
          setErrors({})
          setSubmitError(undefined)
        }}
      />
      {submitError && <p className={styles.error}>{submitError}</p>}
      <div className={styles.buttons}>
        <Button variant="secondary" disabled={mutation.isPending} onClick={onCancel}>
          Скасувати
        </Button>
        <Button type="submit" loading={mutation.isPending}>
          Додати
        </Button>
      </div>
    </form>
  )
}
