import type { Task } from '../../api/types'

export interface TaskCellProps {
  task: Task
  onClick: () => void
  /** For the admin in the "In progress" tab — who is doing it */
  showAssignee?: boolean
  /** Status on the right — redundant in a single-tab list */
  showStatus?: boolean
}
