import type { MetricDefinition, MetricDefinitionCreate, MetricDefinitionUpdate, MetricType } from '../../api/types'
import { DICTIONARY_KEY_PATTERN, DICTIONARY_LIMITS, type MetricPreset } from '../../constants/dictionaries'
import { parseDecimal, toDecimalInput } from '../../lib/format'

// A4 form state — strings, as the admin types them

export interface MetricFormValues {
  label: string
  /** Create only — immutable afterwards */
  key: string
  unit: string
  type: MetricType
  min: string
  max: string
}

export type DictionaryErrors = Partial<Record<string, string>>

export const EMPTY_METRIC_FORM: MetricFormValues = { label: '', key: '', unit: '', type: 'number', min: '', max: '' }

export const fromPreset = ({ key, label, unit }: MetricPreset): MetricFormValues => ({
  ...EMPTY_METRIC_FORM,
  key,
  label,
  unit,
})

export const fromMetric = (metric: MetricDefinition): MetricFormValues => ({
  label: metric.label,
  key: metric.key,
  unit: metric.unit ?? '',
  type: metric.type,
  min: toDecimalInput(metric.min),
  max: toDecimalInput(metric.max),
})

const sameLabel = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase()

export const validateLabel = (label: string, otherLabels: string[]) => {
  if (!label.trim()) return 'Вкажіть назву'
  if (label.trim().length > DICTIONARY_LIMITS.LABEL) return `До ${DICTIONARY_LIMITS.LABEL} символів`
  if (otherLabels.some((other) => sameLabel(other, label))) return 'Така назва вже є'
  return undefined
}

export const validateMetricForm = (
  values: MetricFormValues,
  { isCreate, others }: { isCreate: boolean; others: MetricDefinition[] },
): DictionaryErrors => {
  const errors: DictionaryErrors = {}

  errors.label = validateLabel(
    values.label,
    others.map((metric) => metric.label),
  )

  if (isCreate) {
    if (!DICTIONARY_KEY_PATTERN.test(values.key)) {
      errors.key = 'Латиницею без пробілів, 2–40 символів, напр. inletPressure'
    } else if (others.some((metric) => metric.key === values.key)) errors.key = 'Такий ключ уже є'
  }

  if (values.unit.trim().length > DICTIONARY_LIMITS.UNIT) errors.unit = `До ${DICTIONARY_LIMITS.UNIT} символів`

  // A normal range only makes sense for numbers
  if (values.type === 'number') {
    const min = values.min.trim() ? parseDecimal(values.min) : null
    const max = values.max.trim() ? parseDecimal(values.max) : null
    if (values.min.trim() && min === null) errors.min = 'Число, напр. 0,8'
    if (values.max.trim() && max === null) errors.max = 'Число, напр. 20'
    if (min !== null && max !== null && min > max) errors.max = 'Не менше за мінімум'
  }

  return Object.fromEntries(Object.entries(errors).filter(([, message]) => message))
}

/** Empty range → null (clear it); for non-numeric metrics the range is always removed */
const toNorm = (values: MetricFormValues, field: 'min' | 'max') =>
  values.type === 'number' && values[field].trim() ? parseDecimal(values[field]) : null

export const toMetricCreateBody = (values: MetricFormValues, order: number): MetricDefinitionCreate => ({
  key: values.key,
  label: values.label.trim(),
  unit: values.unit.trim(),
  type: values.type,
  min: toNorm(values, 'min'),
  max: toNorm(values, 'max'),
  order,
})

/** PATCH with changed fields only. null — no changes */
export const toMetricUpdateBody = (
  metric: MetricDefinition,
  values: MetricFormValues,
): MetricDefinitionUpdate | null => {
  const next = {
    label: values.label.trim(),
    unit: values.unit.trim(),
    type: values.type,
    min: toNorm(values, 'min'),
    max: toNorm(values, 'max'),
  }
  const prev = {
    label: metric.label,
    unit: metric.unit ?? '',
    type: metric.type,
    min: metric.min ?? null,
    max: metric.max ?? null,
  }
  const body = Object.fromEntries(
    Object.entries(next).filter(([field, value]) => prev[field as keyof typeof prev] !== value),
  )
  return Object.keys(body).length ? body : null
}

interface Ordered {
  id: string
  label: string
  order: number
}

/** Sorted by order, ties by label */
export const sortByOrder = <T extends Ordered>(items: T[]) =>
  [...items].sort((a, b) => a.order - b.order || a.label.localeCompare(b.label, 'uk'))

/**
 * Move an entry one position up (-1) or down (+1).
 * Returns order changes for everyone whose position changed — also fixes duplicates and gaps
 */
export const getReorderPatches = <T extends Ordered>(items: T[], id: string, direction: -1 | 1) => {
  const sorted = sortByOrder(items)
  const index = sorted.findIndex((item) => item.id === id)
  const target = index + direction
  if (index < 0 || target < 0 || target >= sorted.length) return []

  ;[sorted[index], sorted[target]] = [sorted[target], sorted[index]]
  return sorted
    .map((item, position) => ({ id: item.id, order: position + 1, changed: item.order !== position + 1 }))
    .filter((patch) => patch.changed)
    .map(({ id: patchId, order }) => ({ id: patchId, order }))
}

export const getNextOrder = (items: Ordered[]) => Math.max(0, ...items.map((item) => item.order)) + 1
