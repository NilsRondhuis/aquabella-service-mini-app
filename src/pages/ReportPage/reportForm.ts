import type {
  Dictionaries,
  MachineDetails,
  MetricDefinition,
  MetricValue,
  Photo,
  ServiceRecordCreate,
  Task,
  WorkResult,
} from '../../api/types'
import { addDays, getToday, parseDecimal } from '../../lib/format'

// S3 form state — what the servicer enters. Converted to a request by toServiceRecordBody

export type ReportStatus = ServiceRecordCreate['status']

export interface WorkEntry {
  result: WorkResult
  note: string
}

/** Optional report blocks: a disabled block is hidden and not sent */
export interface ReportSections {
  metrics: boolean
  replacedComponents: boolean
  photos: boolean
  watchMetrics: boolean
}

export const EMPTY_SECTIONS: ReportSections = {
  metrics: false,
  replacedComponents: false,
  photos: false,
  watchMetrics: false,
}

export interface ReportFormValues {
  sections: ReportSections
  /** number/text — the string as typed; bool — a switch */
  metrics: Record<string, string | boolean>
  /** Checked work types only */
  works: Record<string, WorkEntry>
  /** Required in every report — defaults to "Normal" */
  status: ReportStatus
  statusNote: string
  /** Already uploaded photos — their ids go into photoIds */
  photos: Photo[]
  /** ids of the replaced machine components — the backend restarts their replacement countdown */
  replacedComponents: string[]
  nextVisit: {
    date: string
    /** Free text: what to do next time (not limited to the dictionary) */
    works: string
    watchMetrics: string[]
    materials: string
    comment: string
  }
}

/** Key — `metrics.<key>`, `works.<key>.note`, `statusNote`, `nextVisit.date`, etc. */
export type ReportErrors = Partial<Record<string, string>>

// ServiceRecordCreate limits from openapi.yaml
export const REPORT_LIMITS = {
  WORK_NOTE: 500,
  STATUS_NOTE: 1000,
  NEXT_WORKS: 1000,
  MATERIALS: 500,
  COMMENT: 1000,
  PHOTOS: 10,
} as const

const NUMBER_ERROR = 'Введіть число, напр. 0,8'
const STATUSES_WITH_NOTE: ReportStatus[] = ['yellow', 'red']

export const isStatusNoteRequired = (status: ReportStatus) => STATUSES_WITH_NOTE.includes(status)

interface ReportContext {
  task: Task
  machine: MachineDetails
  dictionaries: Dictionaries
}

export const createInitialReport = ({ task, machine, dictionaries }: ReportContext): ReportFormValues => {
  const activeWorks = new Set(dictionaries.workTypes.map((workType) => workType.key))
  const period = !machine.selfService ? machine.servicePeriodDays : undefined

  return {
    sections: EMPTY_SECTIONS,
    metrics: Object.fromEntries(
      dictionaries.metrics.map((metric) => [metric.key, metric.type === 'bool' ? false : '']),
    ),
    works: Object.fromEntries(
      // Pre-check only the task's work types
      task.works.filter((key) => activeWorks.has(key)).map((key) => [key, { result: 'done', note: '' }]),
    ),
    status: 'green',
    statusNote: '',
    photos: [],
    replacedComponents: [],
    nextVisit: {
      date: period ? addDays(getToday(), period) : '',
      works: '',
      watchMetrics: [],
      materials: '',
      comment: '',
    },
  }
}

/**
 * A draft made with an old dictionary gets new metrics added and disabled work types removed.
 * ?? — drafts from older form versions without these fields
 */
export const mergeDraft = (initial: ReportFormValues, draft: ReportFormValues): ReportFormValues => ({
  ...draft,
  sections: { ...initial.sections, ...draft.sections },
  status: draft.status ?? initial.status,
  replacedComponents: draft.replacedComponents ?? [],
  // Before v0.13 this was an array of work type keys
  nextVisit: {
    ...draft.nextVisit,
    works: typeof draft.nextVisit.works === 'string' ? draft.nextVisit.works : '',
  },
  metrics: { ...initial.metrics, ...pick(draft.metrics, Object.keys(initial.metrics)) },
})

const pick = <T>(record: Record<string, T>, keys: string[]) =>
  Object.fromEntries(Object.entries(record).filter(([key]) => keys.includes(key)))

const isFilled = (value: string | boolean | undefined) =>
  typeof value === 'boolean' || (typeof value === 'string' && value.trim() !== '')

export const validateReport = (values: ReportFormValues, metrics: MetricDefinition[]): ReportErrors => {
  const errors: ReportErrors = {}

  // All metrics are optional — only validate the format of filled ones
  for (const metric of values.sections.metrics ? metrics : []) {
    const value = values.metrics[metric.key]
    if (metric.type === 'number' && typeof value === 'string' && value.trim() && parseDecimal(value) === null) {
      errors[`metrics.${metric.key}`] = NUMBER_ERROR
    }
  }

  for (const [key, entry] of Object.entries(values.works)) {
    if (entry.note.length > REPORT_LIMITS.WORK_NOTE) errors[`works.${key}.note`] = `До ${REPORT_LIMITS.WORK_NOTE} символів`
  }

  if (isStatusNoteRequired(values.status) && !values.statusNote.trim()) {
    errors.statusNote = 'Опишіть проблему'
  } else if (values.statusNote.length > REPORT_LIMITS.STATUS_NOTE) {
    errors.statusNote = `До ${REPORT_LIMITS.STATUS_NOTE} символів`
  }

  const { date, works, materials, comment } = values.nextVisit
  if (date && date < getToday()) errors['nextVisit.date'] = 'Не раніше сьогодні'
  if (works.length > REPORT_LIMITS.NEXT_WORKS) errors['nextVisit.works'] = `До ${REPORT_LIMITS.NEXT_WORKS} символів`
  if (materials.length > REPORT_LIMITS.MATERIALS) errors['nextVisit.materials'] = `До ${REPORT_LIMITS.MATERIALS} символів`
  if (comment.length > REPORT_LIMITS.COMMENT) errors['nextVisit.comment'] = `До ${REPORT_LIMITS.COMMENT} символів`

  return errors
}

/** POST /api/service-records body. Active dictionary keys only — the backend rejects unknown ones with 400 */
export const toServiceRecordBody = (
  values: ReportFormValues,
  { task, machine, dictionaries }: ReportContext,
): ServiceRecordCreate => {
  const activeWorks = new Set(dictionaries.workTypes.map((workType) => workType.key))
  const activeMetrics = new Set(dictionaries.metrics.map((metric) => metric.key))
  const componentIds = new Set(machine.components.map((component) => component.id))

  const { sections } = values
  const metrics = (sections.metrics ? dictionaries.metrics : []).flatMap((metric): MetricValue[] => {
    const value = values.metrics[metric.key]
    if (!isFilled(value)) return []
    if (typeof value === 'boolean') return [{ key: metric.key, value }]
    const trimmed = (value ?? '').trim()
    return [{ key: metric.key, value: metric.type === 'number' ? (parseDecimal(trimmed) ?? 0) : trimmed }]
  })

  const { date, works, watchMetrics, materials, comment } = values.nextVisit

  return {
    taskId: task.id,
    machineId: task.machine.id ?? '',
    metrics,
    works: Object.entries(values.works)
      .filter(([key]) => activeWorks.has(key))
      .map(([key, { result, note }]) => ({ key, result, ...(note.trim() && { note: note.trim() }) })),
    status: values.status,
    ...(values.statusNote.trim() && { statusNote: values.statusNote.trim() }),
    photoIds: sections.photos ? values.photos.map((photo) => photo.id) : [],
    replacedComponents: sections.replacedComponents
      ? values.replacedComponents.filter((id) => componentIds.has(id))
      : [],
    nextVisit: {
      ...(date && { date }),
      ...(works.trim() && { works: works.trim() }),
      watchMetrics: sections.watchMetrics ? watchMetrics.filter((key) => activeMetrics.has(key)) : [],
      ...(materials.trim() && { materials: materials.trim() }),
      ...(comment.trim() && { comment: comment.trim() }),
    },
  }
}

/** What is still missing — shown under the button while MainButton is disabled */
export const describeMissing = (errors: ReportErrors, uploading: number) => {
  const items: string[] = []
  if (errors.statusNote) items.push('опис проблеми')
  if (Object.keys(errors).some((key) => /^(metrics|works|nextVisit)./.test(key))) {
    items.push('виправте поля, позначені червоним')
  }
  if (uploading) items.push('дочекайтеся завантаження фото')
  return items
}
