import type { MetricDefinition, Task, TaskAdvice } from '../api/types'
import { ACTIVE_TASK_STATUSES, ADVICE_KEYS, type AdviceKey } from '../constants/task'
import { getMachineTitle } from './machine'

/** Overdue — only while still active */
export const isTaskOverdue = ({ status, dueAt }: Pick<Task, 'status' | 'dueAt'>) =>
  ACTIVE_TASK_STATUSES.includes(status) && new Date(dueAt) < new Date()

export const isTaskActive = ({ status }: Pick<Task, 'status'>) => ACTIVE_TASK_STATUSES.includes(status)

/** Task.machine fields are optional in the schema */
export const getTaskMachineTitle = ({ machine }: Pick<Task, 'machine'>) =>
  getMachineTitle({ number: machine.number ?? 0, name: machine.name ?? '' })

export interface AdviceItem {
  key: AdviceKey
  text: string
}

/**
 * Non-empty items of the previous servicer's advice as text, like on the machine card.
 * Source: machine.nextVisitPlan (task form) or task.previousAdvice (task details)
 */
export const getAdviceItems = (advice: Partial<TaskAdvice>, metrics: Map<string, MetricDefinition>): AdviceItem[] => {
  const texts: Record<AdviceKey, string | undefined> = {
    works: advice.works?.trim(),
    watchMetrics: advice.watchMetrics?.map((key) => metrics.get(key)?.label ?? key).join(', '),
    materials: advice.materials?.trim(),
    comment: advice.comment?.trim(),
  }
  return ADVICE_KEYS.flatMap((key) => (texts[key] ? [{ key, text: texts[key] }] : []))
}
