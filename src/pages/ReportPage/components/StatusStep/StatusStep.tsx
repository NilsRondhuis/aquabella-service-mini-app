import { Section } from '../../../../components/UI/Section'
import { Textarea } from '../../../../components/UI/Textarea'
import { REPORT_STATUS_LABELS } from '../../../../constants/report'
import { cn } from '../../../../lib/cn'
import { isStatusNoteRequired, REPORT_LIMITS, type ReportStatus } from '../../reportForm'
import type { StatusStepProps } from './StatusStep.types'
import styles from './StatusStep.module.scss'

const STATUSES = Object.keys(REPORT_STATUS_LABELS) as ReportStatus[]

/** Three large condition buttons (default "Normal" — every report includes a condition). A description is required for 🟡/🔴 */
export const StatusStep = ({ status, statusNote, errors, onStatusChange, onNoteChange }: StatusStepProps) => {
  const noteRequired = isStatusNoteRequired(status)

  return (
    <Section header="Стан автомата">
      <div className={styles.content}>
        <div className={styles.options} role="radiogroup" aria-label="Стан автомата">
          {STATUSES.map((value) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={status === value}
              className={cn(styles.option, styles[value], status === value && styles.selected)}
              onClick={() => onStatusChange(value)}
            >
              {REPORT_STATUS_LABELS[value]}
            </button>
          ))}
        </div>
        <Textarea
          label={noteRequired ? 'Що не так *' : 'Коментар'}
          placeholder={noteRequired ? 'Опишіть проблему' : "Необов'язково"}
          maxLength={REPORT_LIMITS.STATUS_NOTE}
          value={statusNote}
          onChange={(event) => onNoteChange(event.target.value)}
          error={statusNote.length > REPORT_LIMITS.STATUS_NOTE ? errors.statusNote : undefined}
        />
      </div>
    </Section>
  )
}
