import type { MetricType } from '../api/types'
import { MEMBRANE_METRIC_KEYS } from './machine'

// Limits match the backend Joi schema (shemas/dictionary.ts)
export const DICTIONARY_LIMITS = {
  LABEL: 100,
  UNIT: 20,
  KEY: 40,
} as const

/** Key format: Latin camelCase, 2–40 characters */
export const DICTIONARY_KEY_PATTERN = /^[a-z][a-zA-Z0-9]{1,39}$/

export const METRIC_TYPE_LABELS: Record<MetricType, string> = {
  number: 'Число',
  bool: 'Так / ні',
  text: 'Текст',
}

export interface MetricPreset {
  key: string
  label: string
  unit: string
}

/**
 * Default metrics. The machine card must know the membrane keys —
 * it compares the latest readings against the new-membrane values
 */
export const METRIC_PRESETS: MetricPreset[] = [
  { key: MEMBRANE_METRIC_KEYS.performance, label: 'Продуктивність мембрани', unit: 'л/хв' },
  { key: MEMBRANE_METRIC_KEYS.tds, label: 'TDS пермеату (після мембрани)', unit: 'ppm' },
  { key: 'inletPressure', label: 'Тиск води на вході', unit: 'бар' },
]
