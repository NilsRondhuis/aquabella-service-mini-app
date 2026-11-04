import { useState } from 'react'
import { generatePath, useNavigate } from 'react-router'
import { getErrorText, isApiError } from '../../../../api/ApiError'
import { useCreateMachineMutation, useUpdateMachineMutation } from '../../../../api/queries/machines'
import type { MachineStatus } from '../../../../api/types'
import { MainButton } from '../../../../components/MainButton'
import { Button } from '../../../../components/UI/Button'
import { ChoiceGroup } from '../../../../components/UI/ChoiceGroup'
import { Input } from '../../../../components/UI/Input'
import { Notice } from '../../../../components/UI/Notice'
import { Section } from '../../../../components/UI/Section'
import { Switch } from '../../../../components/UI/Switch'
import { Textarea } from '../../../../components/UI/Textarea'
import { MACHINE_STATUS_LABELS, SERVICE_PERIOD_QUICK_DAYS, SIM_KEYS, SIM_TITLES } from '../../../../constants/machine'
import { ROUTES } from '../../../../constants/routes'
import { useIsInitialScreen } from '../../../../hooks/useBackButton'
import { useDeleteMachine } from '../../../../hooks/useDeleteMachine'
import { useLeaveConfirmation } from '../../../../hooks/useLeaveConfirmation'
import { createLocationState } from '../../../../lib/navigationState'
import { confirmPopup, haptic } from '../../../../lib/telegram'
import {
  EMPTY_FORM,
  fromMachine,
  SERVICE_PERIOD_DAYS,
  TEXT_MAX_LENGTH,
  toCreateBody,
  toUpdateBody,
  validateMachineForm,
  type FormErrors,
  type MachineFormValues,
  type TextField,
} from '../../machineForm'
import { ComponentsEditor } from '../ComponentsEditor'
import { QrCodeSection } from '../QrCodeSection'
import { SimCardFields } from '../SimCardFields'
import type { MachineFormProps } from './MachineForm.types'
import styles from './MachineForm.module.scss'

// ChoiceGroup працює з рядками, а «не перевірявся» в API — null
const STATUS_OPTIONS = (['green', 'yellow', 'red', 'none'] as const).map((value) => ({
  value,
  label: MACHINE_STATUS_LABELS[value],
}))
const toStatusOption = (status: MachineStatus) => status ?? 'none'
const fromStatusOption = (option: (typeof STATUS_OPTIONS)[number]['value']): MachineStatus =>
  option === 'none' ? null : option

const scrollToFirstError = () =>
  // Після рендеру помилок
  requestAnimationFrame(() =>
    document.querySelector('[aria-invalid="true"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' }),
  )

/** A2 — створення або редагування автомата (тільки адмін). PATCH надсилає тільки змінені поля */
export const MachineForm = ({ machine }: MachineFormProps) => {
  const isEdit = Boolean(machine)
  const navigate = useNavigate()
  const isInitialScreen = useIsInitialScreen()
  const createMutation = useCreateMachineMutation()
  const updateMutation = useUpdateMachineMutation(machine?.id ?? '')
  const { deleteMachine, isDeleting } = useDeleteMachine()
  const isSaving = createMutation.isPending || updateMutation.isPending

  const [initialValues] = useState(() => (machine ? fromMachine(machine) : EMPTY_FORM))
  const [values, setValues] = useState(initialValues)
  // Помилки валідації показуємо після першої спроби зберегти, а не під час набору
  const [showErrors, setShowErrors] = useState(false)
  const [serverErrors, setServerErrors] = useState<FormErrors>({})
  const [submitError, setSubmitError] = useState<string>()
  const [notice, setNotice] = useState<string>()

  const allowLeave = useLeaveConfirmation(JSON.stringify(values) !== JSON.stringify(initialValues))

  const validationErrors = validateMachineForm(values)
  const errors: FormErrors = { ...(showErrors ? validationErrors : {}), ...serverErrors }

  const setField = <K extends keyof MachineFormValues>(field: K, value: MachineFormValues[K]) => {
    setValues((current) => ({ ...current, [field]: value }))
    setNotice(undefined)
    if (serverErrors[field]) setServerErrors((current) => ({ ...current, [field]: undefined }))
  }

  const textProps = (field: TextField) => ({
    value: values[field],
    onChange: (event: { target: { value: string } }) => setField(field, event.target.value),
    error: errors[field],
  })

  // Після збереження — картка автомата замість форми; назад з неї — туди ж, куди й з форми
  const goToCard = (machineId: string, text: string) =>
    navigate(generatePath(ROUTES.MACHINE, { machineId }), {
      replace: true,
      state: createLocationState({ entry: isInitialScreen, notice: text }),
    })

  const save = async () => {
    if (!machine) {
      const created = await createMutation.mutateAsync(toCreateBody(values))
      return { id: created.id, text: 'Автомат створено' }
    }
    const body = toUpdateBody(initialValues, values)
    if (!body) return null
    await updateMutation.mutateAsync(body)
    return { id: machine.id, text: 'Зміни збережено' }
  }

  const submit = async () => {
    setShowErrors(true)
    setSubmitError(undefined)
    if (Object.keys(validationErrors).length) {
      haptic.error()
      scrollToFirstError()
      return
    }

    try {
      const result = await save()
      if (!result) {
        setNotice('Змін немає')
        return
      }
      haptic.success()
      allowLeave()
      goToCard(result.id, result.text)
    } catch (error) {
      haptic.error()
      if (isApiError(error, 409)) {
        setServerErrors({ number: 'Номер зайнятий' })
        scrollToFirstError()
      } else if (isApiError(error, 404)) {
        setSubmitError('Автомат не знайдено — можливо, його вже видалили')
      } else {
        // 400 — повідомлення валідатора можна показати у формі (§7 ТЗ)
        setSubmitError(isApiError(error, 400) ? error.message : getErrorText(error))
      }
    }
  }

  const toggleActive = async (isActive: boolean) => {
    if (!isActive) {
      const confirmed = await confirmPopup({
        title: 'Вимкнути автомат?',
        message: 'Він зникне зі списку сервісантів і з нагадувань. Увімкнути можна будь-коли',
        confirmText: 'Вимкнути',
        destructive: true,
      })
      if (!confirmed) return
    }
    setField('isActive', isActive)
  }

  const handleDelete = async () => {
    if (!machine) return
    const result = await deleteMachine(machine)
    if (!result) return
    if (!result.ok) {
      setSubmitError(result.text)
      return
    }
    allowLeave()
    navigate(ROUTES.ADMIN_MACHINES, { replace: true, state: createLocationState({ notice: result.text }) })
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>{machine ? `Автомат №${machine.number}` : 'Новий автомат'}</h1>

      <Section header="Паспорт">
        <div className={styles.fields}>
          <Input label="Номер *" inputMode="numeric" placeholder="напр. 12" {...textProps('number')} />
          <Input label="Назва *" placeholder="напр. Космос" maxLength={TEXT_MAX_LENGTH} {...textProps('name')} />
          <Input label="Дата встановлення" type="date" {...textProps('launchedAt')} />
          <Textarea
            label="Конфігурація"
            placeholder="напр. Двоколонний, з УФ-лампою"
            rows={3}
            maxLength={TEXT_MAX_LENGTH}
            {...textProps('config')}
          />
        </div>
      </Section>

      <Section header="SIM-картки" footer="Нагадування адміну прийде в бот за 2 дні до наступного поповнення">
        <div className={styles.fields}>
          {SIM_KEYS.map((key) => (
            <SimCardFields
              key={key}
              simKey={key}
              title={SIM_TITLES[key]}
              value={values[key]}
              errors={errors}
              onChange={(patch) => setField(key, { ...values[key], ...patch })}
            />
          ))}
        </div>
      </Section>

      {!isEdit && (
        <Section
          header="Попередні показники лічильників"
          footer="Необов'язково, але бажано: без них таблиця не порахує витрату за перший місяць. Обидва поля разом або жодного"
        >
          <div className={styles.fields}>
            <Input
              label="💡 Світло"
              inputMode="decimal"
              suffix="кВт·год"
              autoComplete="off"
              {...textProps('initialElectricity')}
            />
            <Input label="💧 Вода" inputMode="decimal" suffix="м³" autoComplete="off" {...textProps('initialWater')} />
          </div>
        </Section>
      )}

      <Section header="Витратні матеріали">
        <ComponentsEditor
          components={values.components}
          errors={errors}
          onChange={(components) => setField('components', components)}
        />
      </Section>

      <Section header="Сервіс">
        <div className={styles.fields}>
          <Switch
            label="Самообслуговування"
            description="Власник обслуговує сам — нагадувань про ТО немає"
            checked={values.selfService}
            onChange={(checked) => setField('selfService', checked)}
          />
          {!values.selfService && (
            <>
              <Input
                label="Період сервісу"
                inputMode="numeric"
                suffix="дн."
                placeholder="напр. 30"
                hint={`Від ${SERVICE_PERIOD_DAYS.min} до ${SERVICE_PERIOD_DAYS.max} днів`}
                {...textProps('servicePeriodDays')}
              />
              <div className={styles.quick}>
                {SERVICE_PERIOD_QUICK_DAYS.map((days) => (
                  <Button
                    key={days}
                    variant="secondary"
                    aria-label={`${days} днів`}
                    onClick={() => setField('servicePeriodDays', String(days))}
                  >
                    {days}
                  </Button>
                ))}
              </div>
            </>
          )}
          {isEdit && <Input label="Наступне ТО" type="date" {...textProps('nextServiceAt')} />}
        </div>
      </Section>

      <Section header="Фінанси">
        <div className={styles.fields}>
          <Input label="Оренда" inputMode="decimal" suffix="грн/міс" {...textProps('rent')} />
          <Input label="Тариф на воду" inputMode="decimal" suffix="грн/м³" {...textProps('waterTariff')} />
          <Input label="Тариф на світло" inputMode="decimal" suffix="грн/кВт·год" {...textProps('electricityTariff')} />
          <Textarea label="Примітка" rows={2} maxLength={TEXT_MAX_LENGTH} {...textProps('financeNote')} />
        </div>
      </Section>

      {machine && (
        <>
          <Section header="Стан" footer="Зазвичай змінюється звітом — тут тільки ручне виправлення">
            <div className={styles.fields}>
              <ChoiceGroup
                label="Стан автомата"
                options={STATUS_OPTIONS}
                value={toStatusOption(values.status)}
                onChange={(option) => setField('status', fromStatusOption(option))}
              />
              <Textarea label="Примітка до стану" rows={2} maxLength={TEXT_MAX_LENGTH} {...textProps('statusNote')} />
            </div>
          </Section>

          <QrCodeSection machine={machine} />

          <Section header="Активність">
            <div className={styles.fields}>
              <Switch
                label="Автомат працює"
                description="Вимкнений зникає зі списку сервісантів і з нагадувань"
                checked={values.isActive}
                onChange={toggleActive}
              />
            </div>
          </Section>
        </>
      )}

      {notice && <Notice variant="warning">{notice}</Notice>}
      {submitError && <Notice variant="error">{submitError}</Notice>}

      {machine && (
        <div className={styles.actions}>
          <Button variant="destructive" stretched loading={isDeleting} disabled={isSaving} onClick={handleDelete}>
            🗑 Видалити автомат
          </Button>
        </div>
      )}

      <MainButton
        text={isEdit ? 'Зберегти зміни' : 'Створити автомат'}
        loading={isSaving}
        disabled={isDeleting}
        onClick={submit}
      />
    </div>
  )
}
