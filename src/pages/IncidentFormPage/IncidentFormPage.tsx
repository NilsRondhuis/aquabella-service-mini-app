import { useState } from 'react'
import { generatePath, useNavigate, useParams } from 'react-router'
import { getErrorText, isApiError } from '../../api/ApiError'
import { useCreateIncidentMutation } from '../../api/queries/incidents'
import { useMachineQuery } from '../../api/queries/machines'
import { MainButton } from '../../components/MainButton'
import { countUploading, PhotoUploader, type PendingPhoto } from '../../components/PhotoUploader'
import { Notice } from '../../components/UI/Notice'
import { Placeholder } from '../../components/UI/Placeholder'
import { Section } from '../../components/UI/Section'
import { Textarea } from '../../components/UI/Textarea'
import { INCIDENT_LIMITS, INCIDENT_SEVERITIES, INCIDENT_SEVERITY_LABELS } from '../../constants/incident'
import { ROUTES } from '../../constants/routes'
import { useIsInitialScreen } from '../../hooks/useBackButton'
import { useLeaveConfirmation } from '../../hooks/useLeaveConfirmation'
import { cn } from '../../lib/cn'
import { getMachineTitle } from '../../lib/machine'
import { haptic } from '../../lib/telegram'
import { IncidentSuccess } from './components/IncidentSuccess'
import {
  EMPTY_INCIDENT_FORM,
  isIncidentFormDirty,
  toIncidentCreateBody,
  validateIncidentForm,
  type IncidentFormValues,
} from './incidentForm'
import styles from './IncidentFormPage.module.scss'

const SUBMIT_ERRORS: Partial<Record<number, string>> = {
  404: 'Автомат не знайдено або вимкнено',
}

const scrollToFirstError = () =>
  requestAnimationFrame(() =>
    document.querySelector('[aria-invalid="true"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' }),
  )

/**
 * S5 — report a problem from the machine card (any role).
 * Admins get a bot notification; the backend raises the machine status itself
 */
export const IncidentFormPage = () => {
  const { machineId = '' } = useParams()
  const navigate = useNavigate()
  const isInitialScreen = useIsInitialScreen()
  const machine = useMachineQuery(machineId)
  const mutation = useCreateIncidentMutation()

  const [values, setValues] = useState<IncidentFormValues>(EMPTY_INCIDENT_FORM)
  const [pending, setPending] = useState<PendingPhoto[]>([])
  const [showErrors, setShowErrors] = useState(false)
  const [submitError, setSubmitError] = useState<string>()
  const [isSent, setIsSent] = useState(false)

  const allowLeave = useLeaveConfirmation(!isSent && (isIncidentFormDirty(values) || pending.length > 0))

  const validationErrors = validateIncidentForm(values)
  const errors = showErrors ? validationErrors : {}
  const uploading = countUploading(pending)

  const setField = <K extends keyof IncidentFormValues>(field: K, value: IncidentFormValues[K]) =>
    setValues((current) => ({ ...current, [field]: value }))

  const backToMachine = () => {
    // Not opened from the card (it is the first screen) — replace it with the card, otherwise just go back
    if (isInitialScreen) navigate(generatePath(ROUTES.MACHINE, { machineId }), { replace: true })
    else navigate(-1)
  }

  const submit = async () => {
    setShowErrors(true)
    if (Object.keys(validationErrors).length) {
      haptic.error()
      scrollToFirstError()
      return
    }
    setSubmitError(undefined)
    try {
      await mutation.mutateAsync(toIncidentCreateBody(machineId, values))
      haptic.success()
      allowLeave()
      setIsSent(true)
      window.scrollTo({ top: 0 })
    } catch (error) {
      haptic.error()
      const status = isApiError(error) ? error.status : undefined
      setSubmitError(
        (status !== undefined && SUBMIT_ERRORS[status]) ||
          (isApiError(error, 400) ? error.message : getErrorText(error)),
      )
    }
  }

  if (isSent) return <IncidentSuccess closesApp={isInitialScreen} onBackToMachine={backToMachine} />

  if (isApiError(machine.error, 404)) {
    return <Placeholder fullScreen icon="🔍" title="Автомат не знайдено" description="Можливо, його видалили" />
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Повідомити про проблему</h1>
        {machine.data && <p className={styles.subtitle}>{getMachineTitle(machine.data)}</p>}
      </header>

      <Section header="Наскільки серйозно *">
        <div className={styles.content}>
          <div
            className={styles.options}
            role="radiogroup"
            aria-label="Наскільки серйозно"
            aria-invalid={Boolean(errors.severity)}
          >
            {INCIDENT_SEVERITIES.map((severity) => (
              <button
                key={severity}
                type="button"
                role="radio"
                aria-checked={values.severity === severity}
                className={cn(styles.option, styles[severity], values.severity === severity && styles.selected)}
                onClick={() => setField('severity', severity)}
              >
                {INCIDENT_SEVERITY_LABELS[severity]}
              </button>
            ))}
          </div>
          {errors.severity && <p className={styles.error}>{errors.severity}</p>}
        </div>
      </Section>

      <Section header="Що сталося *" footer="Адміністратор побачить опис і фото в боті">
        <div className={styles.content}>
          <Textarea
            aria-label="Опис проблеми"
            placeholder="Що сталося і що вже зроблено"
            rows={5}
            maxLength={INCIDENT_LIMITS.DESCRIPTION}
            value={values.description}
            onChange={(event) => setField('description', event.target.value)}
            error={errors.description}
          />
        </div>
      </Section>

      <Section
        header={`Фото · ${values.photos.length + pending.length} / ${INCIDENT_LIMITS.PHOTOS}`}
        footer="Необов'язково, але фото дуже допомагає оцінити проблему"
      >
        <div className={styles.content}>
          <PhotoUploader
            machineId={machineId}
            photos={values.photos}
            pending={pending}
            setPending={setPending}
            limit={INCIDENT_LIMITS.PHOTOS}
            onUploaded={(photo) => setValues((current) => ({ ...current, photos: [...current.photos, photo] }))}
            onRemove={(photoId) =>
              setValues((current) => ({ ...current, photos: current.photos.filter(({ id }) => id !== photoId) }))
            }
          />
        </div>
      </Section>

      {uploading > 0 && <Notice variant="warning">Дочекайтеся завантаження фото</Notice>}
      {submitError && <Notice variant="error">{submitError}</Notice>}

      <MainButton
        text="Надіслати адміністратору"
        disabled={uploading > 0 || mutation.isPending}
        loading={mutation.isPending}
        onClick={submit}
      />
    </div>
  )
}
