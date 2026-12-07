import { useState } from 'react'
import { getErrorText, isApiError } from '../../../../api/ApiError'
import { useCreateMeterReadingMutation } from '../../../../api/queries/meterReadings'
import { MainButton } from '../../../../components/MainButton'
import { Input } from '../../../../components/UI/Input'
import { Section } from '../../../../components/UI/Section'
import { useLeaveConfirmation } from '../../../../hooks/useLeaveConfirmation'
import { formatMonth, formatNumber, parseDecimal } from '../../../../lib/format'
import { confirmPopup, haptic } from '../../../../lib/telegram'
import type { MeterFormProps } from './MeterForm.types'
import styles from './MeterForm.module.scss'

const NUMBER_ERROR = 'Введіть число, напр. 15230 або 842,5'

const getFieldError = (raw: string) => (raw.trim() && parseDecimal(raw) === null ? NUMBER_ERROR : undefined)

/** S4 form: electricity and water for the current month */
export const MeterForm = ({ machineId, previous, onSaved }: MeterFormProps) => {
  const [electricity, setElectricity] = useState('')
  const [water, setWater] = useState('')
  const [submitError, setSubmitError] = useState<string>()
  const mutation = useCreateMeterReadingMutation(machineId)

  const electricityValue = parseDecimal(electricity)
  const waterValue = parseDecimal(water)
  const canSubmit = electricityValue !== null && waterValue !== null

  useLeaveConfirmation(Boolean(electricity.trim() || water.trim()) && !mutation.isSuccess)

  const submit = async (confirmLower = false) => {
    if (electricityValue === null || waterValue === null) return
    setSubmitError(undefined)

    try {
      const reading = await mutation.mutateAsync({ electricity: electricityValue, water: waterValue, confirmLower })
      haptic.success()
      onSaved(reading)
    } catch (error) {
      // 409: readings already entered — after the history refresh the page shows them instead of the form
      if (isApiError(error, 409)) {
        haptic.warning()
        return
      }

      if (isApiError(error, 422)) {
        haptic.warning()
        const confirmed = await confirmPopup({
          title: 'Значення менше за попереднє',
          message: 'Лічильник замінили?',
          confirmText: 'Так, замінили',
        })
        if (confirmed) await submit(true)
        return
      }

      haptic.error()
      // 400 — the validator message can be shown in the form (spec §7)
      setSubmitError(isApiError(error, 400) ? error.message : getErrorText(error))
    }
  }

  const previousHint = (value: number, unit: string) =>
    previous ? `Попереднє: ${formatNumber(value)} ${unit} (${formatMonth(previous.month)})` : 'Попередніх показань немає'

  return (
    <>
      <Section header="Показання за цей місяць">
        <div className={styles.fields}>
          <Input
            label="💡 Світло"
            suffix="кВт·год"
            inputMode="decimal"
            autoComplete="off"
            enterKeyHint="next"
            value={electricity}
            onChange={(event) => setElectricity(event.target.value)}
            error={getFieldError(electricity)}
            hint={previousHint(previous?.electricity ?? 0, 'кВт·год')}
          />
          <Input
            label="💧 Вода"
            suffix="м³"
            inputMode="decimal"
            autoComplete="off"
            enterKeyHint="done"
            value={water}
            onChange={(event) => setWater(event.target.value)}
            error={getFieldError(water)}
            hint={previousHint(previous?.water ?? 0, 'м³')}
          />
        </div>
      </Section>

      {submitError && (
        <p className={styles.error} role="alert">
          {submitError}
        </p>
      )}

      <MainButton
        text="Зберегти показання"
        disabled={!canSubmit}
        loading={mutation.isPending}
        onClick={() => submit()}
      />
    </>
  )
}
