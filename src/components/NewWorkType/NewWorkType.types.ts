import type { WorkType } from '../../api/types'

export interface NewWorkTypeProps {
  /** Active work types — to avoid a duplicate label and to append the new one to the end of the list */
  workTypes: WorkType[]
  onCreated: (workType: WorkType) => void
}
