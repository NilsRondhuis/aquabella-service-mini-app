import { useState } from 'react'
import { generatePath, useNavigate, useSearchParams } from 'react-router'
import { getErrorText, isApiError } from '../../api/ApiError'
import { useDictionariesQuery, useDictionaryMaps } from '../../api/queries/dictionaries'
import { useIncidentQuery } from '../../api/queries/incidents'
import { useMachineQuery } from '../../api/queries/machines'
import { useSettingsQuery } from '../../api/queries/settings'
import { useCreateTaskMutation } from '../../api/queries/tasks'
import { ErrorState } from '../../components/ErrorState'
import { MainButton } from '../../components/MainButton'
import { NewWorkType } from '../../components/NewWorkType'
import { Button } from '../../components/UI/Button'
import { Checkbox } from '../../components/UI/Checkbox'
import { ChoiceGroup } from '../../components/UI/ChoiceGroup'
import { Input } from '../../components/UI/Input'
import { Notice } from '../../components/UI/Notice'
import { Placeholder } from '../../components/UI/Placeholder'
import { Section } from '../../components/UI/Section'
import { Skeleton } from '../../components/UI/Skeleton'
import { Textarea } from '../../components/UI/Textarea'
import { ROUTES } from '../../constants/routes'
import { TASK_LIMITS, TASK_TYPE_LABELS, WORK_SEARCH_FROM } from '../../constants/task'
import { useIsInitialScreen } from '../../hooks/useBackButton'
import { useCurrentUser } from '../../hooks/useCurrentUser'
import { useLeaveConfirmation } from '../../hooks/useLeaveConfirmation'
import { addDays, formatDateTime, getToday } from '../../lib/format'
import { createLocationState } from '../../lib/navigationState'
import { getAdviceItems } from '../../lib/task'
import { haptic } from '../../lib/telegram'
import { DueDateField } from './components/DueDateField'
import { MachinePicker } from './components/MachinePicker'
import { PreviousAdvice } from './components/PreviousAdvice'
import { TaskPreview } from './components/TaskPreview'
import {
  createEmptyTaskForm,
  parseTaskType,
  toTaskCreateBody,
  validateTaskForm,
  type ResolvedTaskForm,
  type TaskFormValues,
} from './taskForm'
import type { TaskFormProps } from './TaskFormPage.types'
import styles from './TaskFormPage.module.scss'

const TYPE_OPTIONS = (Object.keys(TASK_TYPE_LABELS) as Array<keyof typeof TASK_TYPE_LABELS>).map((value) => ({
  value,
  label: TASK_TYPE_LABELS[value],
}))

const SUBMIT_ERRORS: Partial<Record<number, string>> = {
  404: 'Автомат не знайдено або вимкнено',
  503: 'Група сервісантів не налаштована — зверніться до розробника',
}

const scrollToFirstError = () =>
  requestAnimationFrame(() =>
    document.querySelector('[aria-invalid="true"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' }),
  )

/**
 * A7 — new task. Once published, it appears in the servicers' group right away.
 * Servicers (from the machine card) get the same flow, but cannot add work types to the dictionary
 */
const TaskForm = ({ incident, incidentFailed }: TaskFormProps) => {
  const navigate = useNavigate()
  const isInitialScreen = useIsInitialScreen()
  const { isAdmin } = useCurrentUser()
  const [searchParams] = useSearchParams()
  // Opened from the machine card or from the bot with machineId — the machine is locked
  const lockedMachineId = searchParams.get('machineId')

  // For an incident (A8 or the bot) the comment = its description; the admin may change it
  const [initialValues] = useState(() =>
    createEmptyTaskForm(lockedMachineId, parseTaskType(searchParams.get('type')), incident?.description),
  )
  const [values, setValues] = useState(initialValues)
  const [step, setStep] = useState<'edit' | 'preview'>('edit')
  const [showErrors, setShowErrors] = useState(false)
  const [workSearch, setWorkSearch] = useState('')
  const [submitError, setSubmitError] = useState<string>()

  const dictionaries = useDictionariesQuery()
  const settings = useSettingsQuery()
  const machine = useMachineQuery(values.machineId ?? '')
  const mutation = useCreateTaskMutation()

  const allowLeave = useLeaveConfirmation(JSON.stringify(values) !== JSON.stringify(initialValues))

  // Previous servicer's recommendations; work types are checked by the admin
  const { metrics } = useDictionaryMaps()
  const adviceItems = machine.data ? getAdviceItems(machine.data.nextVisitPlan, metrics) : []
  // Default deadline — until the admin changes the field
  const defaultDueDays = settings.data?.defaultDueDays
  const resolved: ResolvedTaskForm = {
    ...values,
    dueDate: values.dueDate ?? (defaultDueDays !== undefined ? addDays(getToday(), defaultDueDays) : ''),
  }

  const validationErrors = validateTaskForm(resolved)
  const errors = showErrors ? validationErrors : {}

  const setField = <K extends keyof TaskFormValues>(field: K, value: TaskFormValues[K]) =>
    setValues((current) => ({ ...current, [field]: value }))

  // Work search — only when the list is long
  const workTypes = dictionaries.data?.workTypes ?? []
  const showWorkSearch = workTypes.length > WORK_SEARCH_FROM
  const workSearchQuery = showWorkSearch ? workSearch.trim().toLowerCase() : ''
  const visibleWorkTypes = workSearchQuery
    ? workTypes.filter((workType) => workType.label.toLowerCase().includes(workSearchQuery))
    : workTypes

  const toggleWork = (key: string, checked: boolean) =>
    setValues((current) => ({
      ...current,
      works: checked ? [...current.works, key] : current.works.filter((work) => work !== key),
    }))

  const goToPreview = () => {
    setShowErrors(true)
    if (Object.keys(validationErrors).length || !machine.data) {
      haptic.error()
      scrollToFirstError()
      return
    }
    setSubmitError(undefined)
    setStep('preview')
    window.scrollTo({ top: 0 })
  }

  const publish = async () => {
    // The preview opens only once the machine has loaded
    if (!machine.data) return
    setSubmitError(undefined)
    try {
      await mutation.mutateAsync(toTaskCreateBody(resolved, machine.data.nextVisitPlan))
      haptic.success()
      allowLeave()
      // Servicers cannot see the full task list — return to the machine card
      const target = isAdmin
        ? `${ROUTES.ADMIN_TASKS}?${new URLSearchParams({ status: 'open' })}`
        : generatePath(ROUTES.MACHINE, { machineId: machine.data.id })
      navigate(target, {
        replace: true,
        state: createLocationState({ entry: isInitialScreen, notice: 'Задачу опубліковано в групі' }),
      })
    } catch (error) {
      haptic.error()
      const status = isApiError(error) ? error.status : undefined
      setSubmitError(
        (status !== undefined && SUBMIT_ERRORS[status]) ||
          (isApiError(error, 400) ? error.message : getErrorText(error)),
      )
    }
  }

  if (step === 'preview' && machine.data) {
    return (
      <div className={styles.page}>
        <h1 className={styles.title}>Перевірте задачу</h1>
        <TaskPreview values={resolved} machine={machine.data} />
        {submitError && <Notice variant="error">{submitError}</Notice>}
        <div className={styles.actions}>
          <Button variant="secondary" stretched disabled={mutation.isPending} onClick={() => setStep('edit')}>
            ✏️ Редагувати
          </Button>
        </div>
        <MainButton text="Опублікувати в групі" loading={mutation.isPending} onClick={publish} />
      </div>
    )
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Нова задача</h1>

      {incident && (
        <Notice variant="warning">
          ⚠️ Задача по проблемі (повідомив: {incident.reportedBy.name ?? 'сервісант'},{' '}
          {formatDateTime(incident.createdAt)}). Коментар заповнено її описом — можна змінити
        </Notice>
      )}
      {incidentFailed && (
        <Notice variant="error">Не вдалося завантажити опис проблеми — додайте коментар вручну</Notice>
      )}

      <Section header="Автомат *">
        <MachinePicker
          selectedId={values.machineId}
          locked={Boolean(lockedMachineId)}
          error={errors.machineId}
          // A different machine has its own recommendations — reset the selection
          onSelect={(machineId) => setValues((current) => ({ ...current, machineId, advice: [] }))}
        />
      </Section>

      <Section>
        <div className={styles.fields}>
          <ChoiceGroup
            label="Тип *"
            options={TYPE_OPTIONS}
            value={values.type}
            onChange={(type) => setField('type', type)}
            error={errors.type}
          />
          <Textarea
            label="Коментар для виконавця"
            placeholder="Що саме сталося, на що звернути увагу"
            maxLength={TASK_LIMITS.NOTE_MAX_LENGTH}
            value={values.note}
            onChange={(event) => setField('note', event.target.value)}
            error={errors.note}
          />
        </div>
      </Section>

      {adviceItems.length > 0 && (
        <PreviousAdvice
          items={adviceItems}
          selected={values.advice}
          onChange={(advice) => setField('advice', advice)}
        />
      )}

      <Section
        // Search may hide checked items — the count is always visible
        header={values.works.length ? `Роботи * · відмічено ${values.works.length}` : 'Роботи *'}
        footer={errors.works}
      >
        {dictionaries.isPending && <Skeleton rows={4} />}
        {dictionaries.error && (
          <ErrorState compact error={dictionaries.error} onRetry={() => dictionaries.refetch()} />
        )}
        {dictionaries.data && !dictionaries.data.workTypes.length && (
          <Placeholder
            compact
            icon="📭"
            title="Довідник робіт порожній"
            description="Додайте першу роботу кнопкою нижче"
          />
        )}
        {showWorkSearch && (
          <div className={styles.search}>
            <Input
              type="search"
              aria-label="Пошук роботи"
              placeholder="🔍 Пошук роботи"
              autoComplete="off"
              value={workSearch}
              onChange={(event) => setWorkSearch(event.target.value)}
            />
          </div>
        )}
        {showWorkSearch && workSearchQuery && !visibleWorkTypes.length && (
          <Placeholder compact title="Нічого не знайдено" description="Створіть таку роботу кнопкою нижче" />
        )}
        {visibleWorkTypes.length > 0 && (
          <div aria-invalid={Boolean(errors.works)}>
            {visibleWorkTypes.map((workType) => (
              <Checkbox
                key={workType.key}
                label={workType.label}
                checked={values.works.includes(workType.key)}
                onChange={(checked) => toggleWork(workType.key, checked)}
              />
            ))}
          </div>
        )}
        {/* Only the admin adds work types to the dictionary */}
        {isAdmin && dictionaries.data && (
          <NewWorkType
            workTypes={dictionaries.data.workTypes}
            // Check the newly created work type right away; reset the search so it is visible
            onCreated={(workType) => {
              setWorkSearch('')
              toggleWork(workType.key, true)
            }}
          />
        )}
      </Section>

      <Section>
        <div className={styles.fields}>
          <DueDateField
            value={resolved.dueDate}
            defaultDueDays={defaultDueDays}
            error={errors.dueDate}
            onChange={(date) => setField('dueDate', date)}
          />
          <Input
            label="Ціна"
            inputMode="decimal"
            suffix="грн"
            placeholder="Необов'язково"
            autoComplete="off"
            value={values.price}
            onChange={(event) => setField('price', event.target.value)}
            error={errors.price}
          />
        </div>
      </Section>

      <MainButton text="Переглянути перед публікацією" onClick={goToPreview} />
    </div>
  )
}

/** ?incidentId= — load the incident first: its description becomes the initial comment */
export const TaskFormPage = () => {
  const [searchParams] = useSearchParams()
  const incidentId = searchParams.get('incidentId')
  const incident = useIncidentQuery(incidentId)

  if (incidentId && incident.isPending) {
    return (
      <div className={styles.page}>
        <Section>
          <Skeleton rows={4} />
        </Section>
      </div>
    )
  }

  // Failed to load the incident — the form still works, just without the description
  return <TaskForm incident={incident.data} incidentFailed={Boolean(incidentId && incident.isError)} />
}
