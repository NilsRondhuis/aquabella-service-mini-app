import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { generatePath, useNavigate, useParams } from 'react-router'
import { isApiError } from '../../api/ApiError'
import { useDictionariesQuery } from '../../api/queries/dictionaries'
import { useMachineQuery } from '../../api/queries/machines'
import { useTaskQuery } from '../../api/queries/tasks'
import { ErrorState } from '../../components/ErrorState'
import { Button } from '../../components/UI/Button'
import { Placeholder } from '../../components/UI/Placeholder'
import { Section } from '../../components/UI/Section'
import { Skeleton } from '../../components/UI/Skeleton'
import { ROUTES } from '../../constants/routes'
import { useCurrentUser } from '../../hooks/useCurrentUser'
import { loadDraft } from '../../lib/draftStorage'
import { getReportDraftKey, REPORT_DRAFT_VERSION } from '../../lib/reportDraft'
import { ReportForm } from './components/ReportForm'
import type { ReportDraft } from './components/ReportForm/ReportForm.types'
import { ReportSuccess } from './components/ReportSuccess'
import styles from './ReportPage.module.scss'

/**
 * S3 — service report. Only for your own claimed task: the machine comes from GET /api/tasks/{taskId}.
 * Draft is stored under the key report:<taskId>
 */
export const ReportPage = () => {
  const { taskId = '' } = useParams()
  const navigate = useNavigate()
  const { user } = useCurrentUser()
  const [isSubmitted, setIsSubmitted] = useState(false)

  const task = useTaskQuery(taskId)
  const machine = useMachineQuery(task.data?.machine.id ?? '')
  const dictionaries = useDictionariesQuery()
  const draft = useQuery({
    queryKey: ['draft', getReportDraftKey(taskId)],
    queryFn: async () => {
      const saved = await loadDraft<ReportDraft>(getReportDraftKey(taskId))
      return saved?.version === REPORT_DRAFT_VERSION ? saved : null
    },
    // Read the draft once on open — after that the form manages it
    staleTime: Infinity,
    gcTime: 0,
  })

  if (isSubmitted) return <ReportSuccess />

  // Servicers see only their own tasks — someone else's or a missing one returns 404
  if (isApiError(task.error, 404)) return <Placeholder fullScreen icon="🔍" title="Задачу не знайдено" />
  const error = task.error ?? machine.error ?? dictionaries.error
  if (error) {
    return (
      <ErrorState
        fullScreen
        error={error}
        onRetry={() => Promise.all([task.refetch(), machine.refetch(), dictionaries.refetch()])}
      />
    )
  }

  if (!task.data || !machine.data || !dictionaries.data || draft.isPending) {
    return (
      <div className={styles.loading}>
        <Section>
          <Skeleton rows={4} />
        </Section>
        <Section>
          <Skeleton rows={3} />
        </Section>
      </div>
    )
  }

  const { status, assignee, serviceRecordId } = task.data

  if (status === 'done') {
    return (
      <Placeholder
        fullScreen
        icon="✅"
        title="Звіт по цій задачі вже надіслано"
        action={
          serviceRecordId && (
            <Button onClick={() => navigate(generatePath(ROUTES.SERVICE_RECORD, { recordId: serviceRecordId }))}>
              📄 Переглянути звіт
            </Button>
          )
        }
      />
    )
  }
  if (status !== 'claimed') {
    return <Placeholder fullScreen icon="⏸" title="Задача не в роботі" description="Звіт можна заповнити тільки по взятій задачі" />
  }
  if (assignee?.id !== user.id) {
    return <Placeholder fullScreen icon="👤" title="Задача взята іншим" description={assignee ? `Виконавець: ${assignee.name}` : undefined} />
  }

  return (
    <ReportForm
      key={taskId}
      task={task.data}
      machine={machine.data}
      dictionaries={dictionaries.data}
      draft={draft.data ?? null}
      onSubmitted={() => setIsSubmitted(true)}
    />
  )
}
