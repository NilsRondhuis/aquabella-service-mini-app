import type { Task } from '../../api/types'

export interface TaskCellProps {
  task: Task
  onClick: () => void
  /** Для адміна у вкладці «В роботі» — хто виконує */
  showAssignee?: boolean
  /** Статус праворуч — у списку однієї вкладки він зайвий */
  showStatus?: boolean
}
