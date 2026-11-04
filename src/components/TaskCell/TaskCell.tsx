import { TASK_STATUS_LABELS, TASK_TYPE_LABELS } from '../../constants/task'
import { cn } from '../../lib/cn'
import { formatDate, formatNumber } from '../../lib/format'
import { getTaskMachineTitle, isTaskOverdue } from '../../lib/task'
import { Cell } from '../UI/Cell'
import type { TaskCellProps } from './TaskCell.types'
import styles from './TaskCell.module.scss'

/** Рядок задачі: автомат, тип, коментар, дедлайн (прострочений — червоним), ціна */
export const TaskCell = ({ task, onClick, showAssignee = false, showStatus = true }: TaskCellProps) => {
  const overdue = isTaskOverdue(task)
  const meta = [`до ${formatDate(task.dueAt)}`, task.price !== null && `${formatNumber(task.price)} грн`]

  return (
    <Cell
      onClick={onClick}
      subtitle={
        <>
          <span className={styles.type}>{TASK_TYPE_LABELS[task.type]}</span>
          {task.note && <span className={styles.note}>{task.note}</span>}
          {showAssignee && task.assignee && <span className={styles.line}>👤 {task.assignee.name}</span>}
          <span className={cn(styles.line, overdue && styles.overdue)}>
            {meta.filter(Boolean).join(' · ')}
            {overdue && ' · прострочено'}
          </span>
        </>
      }
      after={showStatus ? TASK_STATUS_LABELS[task.status] : undefined}
    >
      {getTaskMachineTitle(task)}
    </Cell>
  )
}
