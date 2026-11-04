import type { ReportErrors, ReportStatus } from '../../reportForm'

export interface StatusStepProps {
  status: ReportStatus
  statusNote: string
  errors: ReportErrors
  onStatusChange: (status: ReportStatus) => void
  onNoteChange: (note: string) => void
}
