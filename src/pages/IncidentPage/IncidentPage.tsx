import { useState } from 'react'
import { generatePath, useNavigate, useParams } from 'react-router'
import { getErrorText, isApiError } from '../../api/ApiError'
import { useIncidentQuery, useResolveIncidentMutation } from '../../api/queries/incidents'
import type { Photo } from '../../api/types'
import { ErrorState } from '../../components/ErrorState'
import { PhotoGrid } from '../../components/PhotoGrid'
import { StatusDot } from '../../components/StatusDot'
import { Button } from '../../components/UI/Button'
import { InfoRow } from '../../components/UI/InfoRow'
import { Notice } from '../../components/UI/Notice'
import type { NoticeVariant } from '../../components/UI/Notice/Notice.types'
import { Placeholder } from '../../components/UI/Placeholder'
import { Section } from '../../components/UI/Section'
import { Skeleton } from '../../components/UI/Skeleton'
import { INCIDENT_SEVERITY_SHORT } from '../../constants/incident'
import { ROUTES } from '../../constants/routes'
import { formatDateTime } from '../../lib/format'
import { getLinkedMachineTitle } from '../../lib/machine'
import { confirmPopup, haptic } from '../../lib/telegram'
import styles from './IncidentPage.module.scss'

interface ActionResult {
  variant: NoticeVariant
  text: string
}

/** A8 — incident details: description, photos; for an open one — create a task or resolve without a task */
export const IncidentPage = () => {
  const { incidentId = '' } = useParams()
  const navigate = useNavigate()
  const { data: incident, error, isPending, refetch } = useIncidentQuery(incidentId)
  const resolve = useResolveIncidentMutation(incidentId)
  const [result, setResult] = useState<ActionResult>()

  if (isPending) {
    return (
      <div className={styles.page}>
        <Section>
          <Skeleton rows={4} />
        </Section>
      </div>
    )
  }
  if (isApiError(error, 404)) return <Placeholder fullScreen icon="🔍" title="Проблему не знайдено" />
  if (error) return <ErrorState fullScreen error={error} onRetry={() => refetch()} />

  const machineId = incident.machine.id
  const isOpen = incident.status === 'open'
  // Photos without id/url (should not happen) are not shown
  const photos = incident.photos.filter((photo): photo is Photo => Boolean(photo.id && photo.url))

  const handleResolve = async () => {
    const confirmed = await confirmPopup({
      title: 'Закрити проблему?',
      message: 'Задачу не буде створено. Статус автомата не зміниться — його оновить наступний звіт',
      confirmText: 'Закрити',
    })
    if (!confirmed) return

    setResult(undefined)
    try {
      await resolve.mutateAsync()
      haptic.success()
      setResult({ variant: 'success', text: 'Проблему закрито' })
    } catch (resolveError) {
      // 409: already resolved (another admin or a report) — data is refetched in onSettled
      if (isApiError(resolveError, 409)) {
        haptic.warning()
        setResult({ variant: 'warning', text: 'Проблему вже закрито — показуємо актуальні дані' })
        return
      }
      haptic.error()
      setResult({ variant: 'error', text: getErrorText(resolveError) })
    }
  }

  const createTask = () => {
    if (!machineId) return
    const query = new URLSearchParams({ machineId, type: 'incident', incidentId: incident.id })
    navigate(`${ROUTES.TASK_NEW}?${query}`)
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>{getLinkedMachineTitle(incident.machine)}</h1>
        <p className={styles.subtitle}>
          <StatusDot status={incident.severity} /> {INCIDENT_SEVERITY_SHORT[incident.severity]} ·{' '}
          {isOpen ? 'відкрита' : 'закрита'}
        </p>
      </header>

      {result && <Notice variant={result.variant}>{result.text}</Notice>}

      <Section header="Проблема">
        <InfoRow label="Повідомив">{incident.reportedBy.name ?? 'Невідомо'}</InfoRow>
        <InfoRow label="Коли">{formatDateTime(incident.createdAt)}</InfoRow>
        <InfoRow label="Опис">{incident.description}</InfoRow>
      </Section>

      {photos.length > 0 && (
        <Section header={`Фото · ${photos.length}`}>
          <PhotoGrid photos={photos} />
        </Section>
      )}

      {!isOpen && (
        <Section header="Закрито">
          {incident.resolvedByName && <InfoRow label="Хто">{incident.resolvedByName}</InfoRow>}
          {incident.resolvedAt && <InfoRow label="Коли">{formatDateTime(incident.resolvedAt)}</InfoRow>}
          <InfoRow label="Як">{incident.resolvedByRecordId ? 'Сервісним звітом' : 'Адміністратором вручну'}</InfoRow>
        </Section>
      )}

      <div className={styles.actions}>
        {isOpen && machineId && (
          <Button stretched disabled={resolve.isPending} onClick={createTask}>
            📌 Створити задачу
          </Button>
        )}
        {incident.resolvedByRecordId && (
          <Button
            stretched
            onClick={() =>
              navigate(generatePath(ROUTES.SERVICE_RECORD, { recordId: incident.resolvedByRecordId ?? '' }))
            }
          >
            📄 Звіт, яким закрито
          </Button>
        )}
        {machineId && (
          <Button
            variant="secondary"
            stretched
            onClick={() => navigate(generatePath(ROUTES.MACHINE, { machineId }))}
          >
            🏭 Картка автомата
          </Button>
        )}
        {isOpen && (
          <Button variant="secondary" stretched loading={resolve.isPending} onClick={handleResolve}>
            ✅ Закрити без задачі
          </Button>
        )}
      </div>
    </div>
  )
}
