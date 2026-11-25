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
 * A7 — нова задача. Після публікації вона одразу з'являється в групі сервісантів.
 * Сервісант (з картки автомата) — той самий флоу, але без додавання робіт у довідник
 */
const TaskForm = ({ incident, incidentFailed }: TaskFormProps) => {
  const navigate = useNavigate()
  const isInitialScreen = useIsInitialScreen()
  const { isAdmin } = useCurrentUser()
  const [searchParams] = useSearchParams()
  // Відкрито з картки автомата або з бота з machineId — автомат зафіксований
  const lockedMachineId = searchParams.get('machineId')

  // По проблемі (A8 чи бот) коментар = її опис; адмін може його змінити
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

  // Рекомендації попереднього сервісанта; роботи адмін відмічає сам
  const { metrics } = useDictionaryMaps()
  const adviceItems = machine.data ? getAdviceItems(machine.data.nextVisitPlan, metrics) : []
  // Дедлайн за замовчуванням — поки адмін не змінив поле сам
  const defaultDueDays = settings.data?.defaultDueDays
  const resolved: ResolvedTaskForm = {
    ...values,
    dueDate: values.dueDate ?? (defaultDueDays !== undefined ? addDays(getToday(), defaultDueDays) : ''),
  }

  const validationErrors = validateTaskForm(resolved)
  const errors = showErrors ? validationErrors : {}

  const setField = <K extends keyof TaskFormValues>(field: K, value: TaskFormValues[K]) =>
    setValues((current) => ({ ...current, [field]: value }))

  // Пошук робіт — тільки коли список довгий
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
    // Перегляд відкривається тільки з завантаженим автоматом
    if (!machine.data) return
    setSubmitError(undefined)
    try {
      await mutation.mutateAsync(toTaskCreateBody(resolved, machine.data.nextVisitPlan))
      haptic.success()
      allowLeave()
      // Списку всіх задач сервісант не бачить — повертаємо на картку автомата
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
          // Рекомендації в іншого автомата свої — вибір скидаємо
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
        // Пошук може сховати відмічені — кількість видно завжди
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
        {/* Довідник робіт поповнює тільки адмін */}
        {isAdmin && dictionaries.data && (
          <NewWorkType
            workTypes={dictionaries.data.workTypes}
            // Щойно створену роботу одразу відмічаємо; пошук скидаємо, щоб її було видно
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

/** ?incidentId= — спершу вантажимо проблему: її опис стає початковим коментарем */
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

  // Проблему не вдалося отримати — форма все одно працює, тільки без опису
  return <TaskForm incident={incident.data} incidentFailed={Boolean(incidentId && incident.isError)} />
}
