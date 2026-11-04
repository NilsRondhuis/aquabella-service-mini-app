import type { Dictionaries, MachineDetails, Task } from '../../../../api/types'
import type { ReportFormValues } from '../../reportForm'

/** Як чернетка лежить у сховищі */
export interface ReportDraft {
  version: number
  savedAt: string
  values: ReportFormValues
}

export interface ReportFormProps {
  task: Task
  machine: MachineDetails
  dictionaries: Dictionaries
  /** Відновлена чернетка — інакше значення за замовчуванням */
  draft: ReportDraft | null
  onSubmitted: () => void
}
