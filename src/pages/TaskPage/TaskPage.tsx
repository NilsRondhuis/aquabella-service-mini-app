import { useState } from 'react'
import { generatePath, useNavigate, useParams } from 'react-router'
import { getErrorText, isApiError } from '../../api/ApiError'
import { useDictionaryMaps } from '../../api/queries/dictionaries'
import {
  useAssignTaskMutation,
  useCancelTaskMutation,
  useReopenTaskMutation,
  useTaskQuery,
} from '../../api/queries/tasks'
import { ErrorState } from '../../components/ErrorState'
import { Button } from '../../components/UI/Button'
import { InfoRow } from '../../components/UI/InfoRow'
import { Notice } from '../../components/UI/Notice'
import type { NoticeVariant } from '../../components/UI/Notice/Notice.types'
import { Placeholder } from '../../components/UI/Placeholder'
import { Section } from '../../components/UI/Section'
import { Skeleton } from '../../components/UI/Skeleton'
import { ROUTES } from '../../constants/routes'
import { ADVICE_LABELS, TASK_STATUS_LABELS, TASK_TYPE_LABELS } from '../../constants/task'
import { useCurrentUser } from '../../hooks/useCurrentUser'
import { cn } from '../../lib/cn'
import { formatDate, formatDateTime, formatNumber } from '../../lib/format'
import { getAdviceItems, getTaskMachineTitle, isTaskActive, isTaskOverdue } from '../../lib/task'
import { confirmPopup, haptic } from '../../lib/telegram'
import { AssigneePicker } from './components/AssigneePicker'
import styles from './TaskPage.module.scss'

interface ActionResult {
  variant: NoticeVariant
  text: string
}

/**
 * Task: S1 → task (servicer) and A6 → details (admin).
 * The assignee of their own claimed task fills in the report; the admin can also reassign, reopen and cancel.
 * The backend sends the group and assignee notifications
 */
export const TaskPage = () => {
  const { taskId = '' } = useParams()
  const navigate = useNavigate()
  const { user, isAdmin } = useCurrentUser()
  const { workTypes, metrics } = useDictionaryMaps()
  const { data: task, error, isPending, refetch } = useTaskQuery(taskId)

  const assign = useAssignTaskMutation(taskId)
  const reopen = useReopenTaskMutation(taskId)
  const cancel = useCancelTaskMutation(taskId)
  const isBusy = assign.isPending || reopen.isPending || cancel.isPending

  const [isPickingAssignee, setIsPickingAssignee] = useState(false)
  const [result, setResult] = useState<ActionResult>()

  const runAction = async (action: () => Promise<unknown>, successText: string) => {
    setResult(undefined)
    try {
      await action()
      haptic.success()
      setResult({ variant: 'success', text: successText })
    } catch (actionError) {
      // 409: someone already changed the status (claimed in the group, completed) — the task is refetched in onSettled
      if (isApiError(actionError, 409)) {
        haptic.warning()
        setResult({ variant: 'warning', text: 'Статус уже змінився — показуємо актуальні дані' })
        return
      }
      haptic.error()
      setResult({
        variant: 'error',
        text: isApiError(actionError, 400) ? 'Виконавець не знайдений або не активний' : getErrorText(actionError),
      })
    } finally {
      setIsPickingAssignee(false)
    }
  }

  if (isPending) {
    return (
      <div className={styles.page}>
        <Section>
          <Skeleton rows={4} />
        </Section>
      </div>
    )
  }

  if (isApiError(error, 404)) return <Placeholder fullScreen icon="🔍" title="Задачу не знайдено" />
  if (error) return <ErrorState fullScreen error={error} onRetry={() => refetch()} />

  // Admin actions — admins only and only for active tasks
  const canManage = isAdmin && isTaskActive(task)
  const overdue = isTaskOverdue(task)
  // Previous servicer's advice passed into the task by the admin (snapshot); null — none passed
  const adviceItems = task.previousAdvice ? getAdviceItems(task.previousAdvice, metrics) : []
  // Report — only your own claimed task (the backend checks the same)
  const canReport = task.status === 'claimed' && task.assignee?.id === user.id

  const handleReopen = async () => {
    const confirmed = await confirmPopup({
      title: 'Повернути в групу?',
      message: `Виконавця ${task.assignee?.name ?? ''} буде знято, у групі з'явиться нова пропозиція`,
      confirmText: 'Повернути',
    })
    if (confirmed) await runAction(() => reopen.mutateAsync(undefined), 'Задачу повернуто в групу')
  }

  const handleCancel = async () => {
    const confirmed = await confirmPopup({
      title: 'Скасувати задачу?',
      message: 'Пропозицію в групі буде позначено як скасовану, виконавець отримає повідомлення',
      confirmText: 'Скасувати задачу',
      destructive: true,
    })
    if (confirmed) await runAction(() => cancel.mutateAsync(undefined), 'Задачу скасовано')
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>{getTaskMachineTitle(task)}</h1>
        <p className={styles.subtitle}>
          {TASK_TYPE_LABELS[task.type]} · <span className={styles[task.status]}>{TASK_STATUS_LABELS[task.status]}</span>
        </p>
      </header>

      {result && <Notice variant={result.variant}>{result.text}</Notice>}

      <Section header="Задача">
        <InfoRow label="Дедлайн">
          <span className={cn(overdue && styles.overdue)}>
            {formatDate(task.dueAt)}
            {overdue && ' · прострочено'}
          </span>
        </InfoRow>
        <InfoRow label="Ціна">{task.price !== null ? `${formatNumber(task.price)} грн` : 'Не вказано'}</InfoRow>
        <InfoRow label="Виконавець">{task.assignee?.name ?? 'Ще ніхто не взяв'}</InfoRow>
        {task.claimedAt && <InfoRow label="Взято в роботу">{formatDateTime(task.claimedAt)}</InfoRow>}
        {task.doneAt && <InfoRow label="Виконано">{formatDateTime(task.doneAt)}</InfoRow>}
        <InfoRow label="Створено">{formatDateTime(task.createdAt)}</InfoRow>
      </Section>

      <Section header="Роботи">
        {task.works.length ? (
          <InfoRow label={`${task.works.length} шт.`}>
            <ul className={styles.list}>
              {task.works.map((key) => (
                <li key={key}>{workTypes.get(key)?.label ?? key}</li>
              ))}
            </ul>
          </InfoRow>
        ) : (
          <Placeholder compact title="Роботи не вказано" />
        )}
      </Section>

      {task.note && (
        <Section header="Коментар для виконавця">
          <InfoRow label="Від адміна">{task.note}</InfoRow>
        </Section>
      )}

      {adviceItems.length > 0 && (
        <Section header="💡 Попередній сервісант радить">
          {adviceItems.map((item) => (
            <InfoRow key={item.key} label={ADVICE_LABELS[item.key]}>
              {item.text}
            </InfoRow>
          ))}
        </Section>
      )}

      {isPickingAssignee && canManage ? (
        <AssigneePicker
          currentAssigneeId={task.assignee?.id}
          disabled={isBusy}
          onCancel={() => setIsPickingAssignee(false)}
          onSelect={(assignee) =>
            runAction(() => assign.mutateAsync(assignee.id), `Задачу призначено: ${assignee.name}`)
          }
        />
      ) : (
        <div className={styles.actions}>
          {canReport && (
            <Button stretched onClick={() => navigate(generatePath(ROUTES.REPORT, { taskId: task.id }))}>
              📝 Заповнити звіт
            </Button>
          )}
          {task.serviceRecordId && (
            <Button
              stretched
              onClick={() =>
                navigate(generatePath(ROUTES.SERVICE_RECORD, { recordId: task.serviceRecordId ?? '' }))
              }
            >
              📄 Звіт
            </Button>
          )}
          {task.machine.id && (
            <Button
              variant="secondary"
              stretched
              onClick={() => navigate(generatePath(ROUTES.MACHINE, { machineId: task.machine.id ?? '' }))}
            >
              🏭 Картка автомата
            </Button>
          )}
          {canManage && (
            <Button variant="secondary" stretched disabled={isBusy} onClick={() => setIsPickingAssignee(true)}>
              👤 {task.assignee ? 'Перепризначити' : 'Призначити'}
            </Button>
          )}
          {canManage && task.status === 'claimed' && (
            <Button variant="secondary" stretched loading={reopen.isPending} disabled={isBusy} onClick={handleReopen}>
              ↩️ Повернути в групу
            </Button>
          )}
          {canManage && (
            <Button variant="destructive" stretched loading={cancel.isPending} disabled={isBusy} onClick={handleCancel}>
              ❌ Скасувати задачу
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
