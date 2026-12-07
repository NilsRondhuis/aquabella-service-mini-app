import type { Dictionaries, MachineDetails, Task } from '../../../../api/types'
import type { ReportFormValues } from '../../reportForm'

/** How the draft is stored */
export interface ReportDraft {
  version: number
  savedAt: string
  values: ReportFormValues
}

export interface ReportFormProps {
  task: Task
  machine: MachineDetails
  dictionaries: Dictionaries
  /** Restored draft — otherwise default values */
  draft: ReportDraft | null
  onSubmitted: () => void
}
