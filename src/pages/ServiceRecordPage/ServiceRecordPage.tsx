import { generatePath, useNavigate, useParams } from 'react-router'
import { isApiError } from '../../api/ApiError'
import { useDictionaryMaps } from '../../api/queries/dictionaries'
import { useServiceRecordQuery } from '../../api/queries/serviceRecords'
import { ErrorState } from '../../components/ErrorState'
import { PhotoGrid } from '../../components/PhotoGrid'
import { StatusDot } from '../../components/StatusDot'
import { Button } from '../../components/UI/Button'
import { Cell } from '../../components/UI/Cell'
import { InfoRow } from '../../components/UI/InfoRow'
import { Placeholder } from '../../components/UI/Placeholder'
import { Section } from '../../components/UI/Section'
import { Skeleton } from '../../components/UI/Skeleton'
import { REPORT_STATUS_LABELS, WORK_RESULT_LABELS } from '../../constants/report'
import { ROUTES } from '../../constants/routes'
import { cn } from '../../lib/cn'
import { formatDateTime, formatIsoDate } from '../../lib/format'
import { formatMetricValue, isMetricOutOfRange } from '../../lib/machine'
import styles from './ServiceRecordPage.module.scss'

/** Надісланий звіт: показники, роботи, стан, фото, план на наступний візит */
export const ServiceRecordPage = () => {
  const { recordId = '' } = useParams()
  const navigate = useNavigate()
  const { metrics, workTypes } = useDictionaryMaps()
  const { data: record, error, isPending, refetch } = useServiceRecordQuery(recordId)

  if (isPending) {
    return (
      <div className={styles.page}>
        <Section>
          <Skeleton rows={4} />
        </Section>
      </div>
    )
  }
  if (isApiError(error, 404)) return <Placeholder fullScreen icon="🔍" title="Звіт не знайдено" />
  if (error) return <ErrorState fullScreen error={error} onRetry={() => refetch()} />

  const { nextVisit } = record
  const hasNextVisit =
    nextVisit.date || nextVisit.works || nextVisit.watchMetrics?.length || nextVisit.materials || nextVisit.comment

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Звіт від {formatDateTime(record.createdAt)}</h1>
        <p className={styles.subtitle}>{record.servicer.name}</p>
        <div className={styles.badges}>
          <StatusDot status={record.status} withLabel />
          <span className={cn(styles.badge, !record.onTime && styles.late)}>
            {record.onTime ? 'вчасно' : 'із запізненням'}
          </span>
          <span className={styles.badge}>показники {Math.round(record.completeness * 100)}%</span>
        </div>
        {record.editedAt && <p className={styles.edited}>✏️ Виправлено адміном {formatDateTime(record.editedAt)}</p>}
      </header>

      {record.statusNote && (
        <Section header="Стан автомата">
          <InfoRow label={REPORT_STATUS_LABELS[record.status]}>{record.statusNote}</InfoRow>
        </Section>
      )}

      <Section header="Показники">
        {record.metrics.length ? (
          record.metrics.map(({ key, value }) => {
            const definition = metrics.get(key)
            const outOfRange = isMetricOutOfRange(value, definition)
            return (
              <Cell
                key={key}
                after={
                  <span className={cn(styles.value, outOfRange && styles.outOfRange)}>
                    {outOfRange && '⚠️ '}
                    {formatMetricValue(value, definition?.unit)}
                  </span>
                }
              >
                {definition?.label ?? key}
              </Cell>
            )
          })
        ) : (
          <Placeholder compact title="Показників не внесено" />
        )}
      </Section>

      <Section header="Роботи">
        {record.works.length ? (
          record.works.map(({ key = '', result, note }) => (
            <Cell key={key} subtitle={note} after={result && WORK_RESULT_LABELS[result]}>
              {workTypes.get(key)?.label ?? key}
            </Cell>
          ))
        ) : (
          <Placeholder compact title="Робіт не відмічено" />
        )}
      </Section>

      {record.photos.length > 0 && (
        <Section header={`Фото · ${record.photos.length}`}>
          <PhotoGrid photos={record.photos} />
        </Section>
      )}

      {hasNextVisit && (
        <Section header="Наступний візит">
          {nextVisit.date && <InfoRow label="Дата">{formatIsoDate(nextVisit.date)}</InfoRow>}
          {nextVisit.works && <InfoRow label="Роботи">{nextVisit.works}</InfoRow>}
          {nextVisit.watchMetrics?.length ? (
            <InfoRow label="Звернути увагу">
              {nextVisit.watchMetrics.map((key) => metrics.get(key)?.label ?? key).join(', ')}
            </InfoRow>
          ) : null}
          {nextVisit.materials && <InfoRow label="Матеріали">{nextVisit.materials}</InfoRow>}
          {nextVisit.comment && <InfoRow label="Коментар">{nextVisit.comment}</InfoRow>}
        </Section>
      )}

      <div className={styles.actions}>
        <Button
          variant="secondary"
          stretched
          onClick={() => navigate(generatePath(ROUTES.MACHINE, { machineId: record.machineId }))}
        >
          🏭 Картка автомата
        </Button>
      </div>
    </div>
  )
}
