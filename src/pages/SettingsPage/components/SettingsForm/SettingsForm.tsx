import { useState } from 'react'
import { getErrorText, isApiError } from '../../../../api/ApiError'
import { useUpdateSettingsMutation } from '../../../../api/queries/settings'
import { MainButton } from '../../../../components/MainButton'
import { Input } from '../../../../components/UI/Input'
import { Notice } from '../../../../components/UI/Notice'
import { Section } from '../../../../components/UI/Section'
import { useLeaveConfirmation } from '../../../../hooks/useLeaveConfirmation'
import { haptic } from '../../../../lib/telegram'
import {
  fromSettings,
  SETTINGS_FIELDS,
  toSettingsUpdate,
  validateSettingsForm,
  type SettingsFormValues,
} from '../../settingsForm'
import type { SettingsFormProps } from './SettingsForm.types'
import styles from './SettingsForm.module.scss'

/** A5 fields. After saving, the settings cache updates — the form is "unchanged" again */
export const SettingsForm = ({ settings }: SettingsFormProps) => {
  const mutation = useUpdateSettingsMutation()
  const [values, setValues] = useState<SettingsFormValues>(() => fromSettings(settings))
  const [result, setResult] = useState<{ variant: 'success' | 'error'; text: string }>()

  const errors = validateSettingsForm(values)
  const hasErrors = Object.keys(errors).length > 0
  const body = hasErrors ? null : toSettingsUpdate(settings, values)
  const isDirty = JSON.stringify(values) !== JSON.stringify(fromSettings(settings))

  useLeaveConfirmation(isDirty)

  const save = async () => {
    if (!body) return
    setResult(undefined)
    try {
      await mutation.mutateAsync(body)
      haptic.success()
      setResult({ variant: 'success', text: '✅ Налаштування збережено' })
    } catch (error) {
      haptic.error()
      setResult({ variant: 'error', text: isApiError(error, 400) ? error.message : getErrorText(error) })
    }
  }

  return (
    <>
      {result && <Notice variant={result.variant}>{result.text}</Notice>}

      <Section footer="Нагадування приходять у бот будь-коли — тихих годин немає">
        <div className={styles.fields}>
          {SETTINGS_FIELDS.map(({ key, label, suffix, min, max, hint }) => (
            <Input
              key={key}
              label={label}
              inputMode="numeric"
              autoComplete="off"
              suffix={suffix}
              hint={hint}
              value={values[key]}
              onChange={(event) => {
                setResult(undefined)
                setValues((current) => ({ ...current, [key]: event.target.value }))
              }}
              placeholder={`${min}–${max}`}
              error={errors[key]}
            />
          ))}
        </div>
      </Section>

      <MainButton text="Зберегти" disabled={!body} loading={mutation.isPending} onClick={save} />
    </>
  )
}
