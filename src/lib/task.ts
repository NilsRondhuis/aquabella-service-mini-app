import type { MetricDefinition, Task, TaskAdvice } from '../api/types'
import { ACTIVE_TASK_STATUSES, ADVICE_KEYS, type AdviceKey } from '../constants/task'
import { getMachineTitle } from './machine'

/** Прострочена — тільки поки ще активна */
export const isTaskOverdue = ({ status, dueAt }: Pick<Task, 'status' | 'dueAt'>) =>
  ACTIVE_TASK_STATUSES.includes(status) && new Date(dueAt) < new Date()

export const isTaskActive = ({ status }: Pick<Task, 'status'>) => ACTIVE_TASK_STATUSES.includes(status)

/** У Task.machine поля необов'язкові за схемою */
export const getTaskMachineTitle = ({ machine }: Pick<Task, 'machine'>) =>
  getMachineTitle({ number: machine.number ?? 0, name: machine.name ?? '' })

export interface AdviceItem {
  key: AdviceKey
  text: string
}

/**
 * Непорожні пункти порад попереднього сервісанта текстом, як на картці автомата.
 * Джерело — machine.nextVisitPlan (форма задачі) або task.previousAdvice (деталі задачі)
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
