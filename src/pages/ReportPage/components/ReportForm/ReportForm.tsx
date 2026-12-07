import { useEffect, useState } from 'react'
import { getErrorText, isApiError } from '../../../../api/ApiError'
import { useCreateServiceRecordMutation } from '../../../../api/queries/serviceRecords'
import { MainButton } from '../../../../components/MainButton'
import type { PendingPhoto } from '../../../../components/PhotoUploader'
import { Button } from '../../../../components/UI/Button'
import { Notice } from '../../../../components/UI/Notice'
import { TASK_TYPE_LABELS } from '../../../../constants/task'
import { removeDraft, saveDraft } from '../../../../lib/draftStorage'
import { formatDateTime } from '../../../../lib/format'
import { getMachineTitle } from '../../../../lib/machine'
import { getReportDraftKey, REPORT_DRAFT_VERSION } from '../../../../lib/reportDraft'
import { confirmPopup, haptic } from '../../../../lib/telegram'
import {
  createInitialReport,
  describeMissing,
  isStatusNoteRequired,
  mergeDraft,
  toServiceRecordBody,
  validateReport,
  type ReportFormValues,
  type ReportSections,
} from '../../reportForm'
import { MetricsStep } from '../MetricsStep'
import { NextVisitStep } from '../NextVisitStep'
import { PhotosStep } from '../PhotosStep'
import { ReplacedComponentsStep } from '../ReplacedComponentsStep'
import { StatusStep } from '../StatusStep'
import { WorksStep } from '../WorksStep'
import type { ReportDraft, ReportFormProps } from './ReportForm.types'
import styles from './ReportForm.module.scss'

const DRAFT_SAVE_DELAY_MS = 500

const SUBMIT_ERRORS: Partial<Record<number, string>> = {
  403: 'Задача взята іншим користувачем',
  404: 'Задачу не знайдено',
  409: 'Звіт по цій задачі вже надіслано або задача вже не в роботі',
}

// 400: the backend lists all problems separated by "; " — show them as a list (spec §7 allows this for forms)
const getSubmitErrors = (error: unknown): string[] => {
  if (isApiError(error, 400)) return error.message.split('; ').filter(Boolean)
  const status = isApiError(error) ? error.status : undefined
  return [(status !== undefined && SUBMIT_ERRORS[status]) || getErrorText(error)]
}

/** S3 — task report: metrics, work, condition, photos, next visit. The draft is saved as you go */
export const ReportForm = ({ task, machine, dictionaries, draft, onSubmitted }: ReportFormProps) => {
  const draftKey = getReportDraftKey(task.id)
  const [initialValues] = useState(() => createInitialReport({ task, machine, dictionaries }))
  const [values, setValues] = useState<ReportFormValues>(() =>
    draft ? mergeDraft(initialValues, draft.values) : initialValues,
  )
  const [restoredAt, setRestoredAt] = useState(draft?.savedAt)
  const [pending, setPending] = useState<PendingPhoto[]>([])
  const [submitErrors, setSubmitErrors] = useState<string[]>([])
  const mutation = useCreateServiceRecordMutation()

  // Save the draft on every change, with a small delay. An empty form is not saved
  useEffect(() => {
    if (JSON.stringify(values) === JSON.stringify(initialValues)) return
    const timer = setTimeout(() => {
      const nextDraft: ReportDraft = { version: REPORT_DRAFT_VERSION, savedAt: new Date().toISOString(), values }
      saveDraft(draftKey, nextDraft)
    }, DRAFT_SAVE_DELAY_MS)
    return () => clearTimeout(timer)
  }, [values, initialValues, draftKey])

  const errors = validateReport(values, dictionaries.metrics)
  // Wait for uploading photos only when the photo block is enabled
  const uploading = values.sections.photos ? pending.filter((item) => !item.error).length : 0
  const missing = describeMissing(errors, uploading)
  const canSubmit = !missing.length && !mutation.isPending

  const update = (patch: Partial<ReportFormValues>) => setValues((current) => ({ ...current, ...patch }))
  const setSection = (key: keyof ReportSections) => (enabled: boolean) =>
    setValues((current) => ({ ...current, sections: { ...current.sections, [key]: enabled } }))

  const startOver = () => {
    pending.forEach((item) => item.controller?.abort())
    setPending([])
    setValues(initialValues)
    setRestoredAt(undefined)
    removeDraft(draftKey)
  }

  const submit = async () => {
    if (!canSubmit) return
    const confirmed = await confirmPopup({
      title: 'Надіслати звіт?',
      message: 'Після надсилання звіт не можна змінити',
      confirmText: 'Надіслати',
    })
    if (!confirmed) return

    setSubmitErrors([])
    try {
      await mutation.mutateAsync(toServiceRecordBody(values, { task, machine, dictionaries }))
      haptic.success()
      removeDraft(draftKey)
      onSubmitted()
    } catch (error) {
      haptic.error()
      // A report is no longer possible — the draft will not be needed
      if (isApiError(error, 403) || isApiError(error, 409)) removeDraft(draftKey)
      setSubmitErrors(getSubmitErrors(error))
    }
  }

  return (
    <div className={styles.form}>
      <header className={styles.header}>
        <h1 className={styles.title}>Звіт · {getMachineTitle(machine)}</h1>
        <p className={styles.subtitle}>{TASK_TYPE_LABELS[task.type]}</p>
        {task.note && <p className={styles.note}>💬 {task.note}</p>}
      </header>

      {restoredAt && (
        <div className={styles.restored}>
          <Notice variant="success">📝 Відновлено чернетку від {formatDateTime(restoredAt)}</Notice>
          <Button variant="secondary" onClick={startOver}>
            Почати заново
          </Button>
        </div>
      )}

      <MetricsStep
        metrics={dictionaries.metrics}
        values={values.metrics}
        previous={machine.lastMetrics}
        errors={errors}
        enabled={values.sections.metrics}
        onEnabledChange={setSection('metrics')}
        onChange={(key, value) => setValues((current) => ({ ...current, metrics: { ...current.metrics, [key]: value } }))}
      />

      <WorksStep
        workTypes={dictionaries.workTypes}
        works={values.works}
        errors={errors}
        onChange={(works) => update({ works })}
      />

      <StatusStep
        status={values.status}
        statusNote={values.statusNote}
        errors={errors}
        onStatusChange={(status) => update({ status })}
        onNoteChange={(statusNote) => update({ statusNote })}
      />

      <ReplacedComponentsStep
        components={machine.components}
        value={values.replacedComponents}
        enabled={values.sections.replacedComponents}
        metricsEnabled={values.sections.metrics && dictionaries.metrics.length > 0}
        onEnabledChange={setSection('replacedComponents')}
        onChange={(replacedComponents) => update({ replacedComponents })}
      />

      <PhotosStep
        machineId={machine.id}
        photos={values.photos}
        pending={pending}
        setPending={setPending}
        suggestPhotos={isStatusNoteRequired(values.status)}
        enabled={values.sections.photos}
        onEnabledChange={setSection('photos')}
        // Photos upload in parallel — functional updates only
        onUploaded={(photo) => setValues((current) => ({ ...current, photos: [...current.photos, photo] }))}
        onRemove={(photoId) =>
          setValues((current) => ({ ...current, photos: current.photos.filter((photo) => photo.id !== photoId) }))
        }
      />

      <NextVisitStep
        value={values.nextVisit}
        metrics={dictionaries.metrics}
        errors={errors}
        watchMetricsEnabled={values.sections.watchMetrics}
        onWatchMetricsEnabledChange={setSection('watchMetrics')}
        onChange={(patch) => setValues((current) => ({ ...current, nextVisit: { ...current.nextVisit, ...patch } }))}
      />

      {submitErrors.length > 0 && (
        <Notice variant="error">
          {submitErrors.length === 1 ? (
            submitErrors[0]
          ) : (
            <span className={styles.errorList}>
              {submitErrors.map((message) => (
                <span key={message}>• {message}</span>
              ))}
            </span>
          )}
        </Notice>
      )}

      {missing.length > 0 && (
        <Notice variant="warning">Щоб надіслати, заповніть: {missing.join('; ')}</Notice>
      )}

      <MainButton text="Надіслати звіт" disabled={!canSubmit} loading={mutation.isPending} onClick={submit} />
    </div>
  )
}
