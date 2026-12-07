import type { MachineDetails, Task, TaskCreate } from '../../api/types'
import { TASK_LIMITS, type AdviceKey } from '../../constants/task'
import { formatNumber, getToday, parseDecimal } from '../../lib/format'

/**
 * A7 form state. null in dueDate — the admin has not touched the field yet, "today + defaultDueDays" applies
 */
export interface TaskFormValues {
  machineId: string | null
  type: Task['type'] | null
  note: string
  works: string[]
  /** Which of the previous servicer's recommendations to include in the task post */
  advice: AdviceKey[]
  dueDate: string | null
  price: string
}

/** Values with defaults applied */
export interface ResolvedTaskForm extends Omit<TaskFormValues, 'dueDate'> {
  dueDate: string
}

export type TaskFormErrors = Partial<Record<keyof TaskFormValues, string>>

const TASK_TYPES = ['planned', 'incident', 'followup'] as const satisfies Task['type'][]

/** ?type= from a bot link; unknown values are ignored */
export const parseTaskType = (value: string | null): Task['type'] | null =>
  TASK_TYPES.find((type) => type === value) ?? null

/** note — the incident description when the task is created for one (?incidentId=) */
export const createEmptyTaskForm = (
  machineId: string | null,
  type: Task['type'] | null,
  note = '',
): TaskFormValues => ({
  machineId,
  type,
  note: note.slice(0, TASK_LIMITS.NOTE_MAX_LENGTH),
  works: [],
  advice: [],
  dueDate: null,
  price: '',
})

export const validateTaskForm = (values: ResolvedTaskForm): TaskFormErrors => {
  const errors: TaskFormErrors = {}

  if (!values.machineId) errors.machineId = 'Оберіть автомат'
  if (!values.type) errors.type = 'Оберіть тип задачі'
  if (!values.works.length) errors.works = 'Відмітьте хоча б одну роботу'

  if (!values.dueDate) errors.dueDate = 'Вкажіть дедлайн'
  else if (values.dueDate < getToday()) errors.dueDate = 'Не раніше сьогодні'

  if (values.note.length > TASK_LIMITS.NOTE_MAX_LENGTH) errors.note = `До ${TASK_LIMITS.NOTE_MAX_LENGTH} символів`

  if (values.price.trim()) {
    const price = parseDecimal(values.price)
    if (price === null || price > TASK_LIMITS.PRICE_MAX) {
      errors.price = `Число від 0 до ${formatNumber(TASK_LIMITS.PRICE_MAX)} грн`
    }
  }

  return errors
}

/**
 * Checked advice from the previous servicer — a snapshot of nextVisitPlan.
 * Nothing checked (or the checked items are empty) — the field is omitted
 */
const toPreviousAdvice = (advice: AdviceKey[], plan: MachineDetails['nextVisitPlan']): TaskCreate['previousAdvice'] => {
  const selected = new Set(advice)
  // works is not sent: the admin moves work advice into the task's work list
  const result: NonNullable<TaskCreate['previousAdvice']> = {
    ...(selected.has('watchMetrics') && plan.watchMetrics?.length && { watchMetrics: plan.watchMetrics }),
    ...(selected.has('materials') && plan.materials?.trim() && { materials: plan.materials.trim() }),
    ...(selected.has('comment') && plan.comment?.trim() && { comment: plan.comment.trim() }),
  }
  return Object.keys(result).length ? result : undefined
}

/** POST /api/tasks body. Call after successful validation */
export const toTaskCreateBody = (values: ResolvedTaskForm, plan: MachineDetails['nextVisitPlan']): TaskCreate => ({
  machineId: values.machineId ?? '',
  type: values.type ?? 'planned',
  note: values.note.trim() || undefined,
  works: [...new Set(values.works)],
  dueDate: values.dueDate,
  price: values.price.trim() ? (parseDecimal(values.price) ?? undefined) : undefined,
  previousAdvice: toPreviousAdvice(values.advice, plan),
})
