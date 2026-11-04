import type { MetricType } from '../api/types'
import { MEMBRANE_METRIC_KEYS } from './machine'

// Ліміти — як у Joi-схемі бекенду (shemas/dictionary.ts)
export const DICTIONARY_LIMITS = {
  LABEL: 100,
  UNIT: 20,
  KEY: 40,
} as const

/** Формат ключа: camelCase латиницею, 2–40 символів */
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
 * Типові показники. Ключі мембрани має знати картка автомата —
 * з ними вона порівнює останні заміри з показниками нової мембрани
 */
export const METRIC_PRESETS: MetricPreset[] = [
  { key: MEMBRANE_METRIC_KEYS.performance, label: 'Продуктивність мембрани', unit: 'л/хв' },
  { key: MEMBRANE_METRIC_KEYS.tds, label: 'TDS пермеату (після мембрани)', unit: 'ppm' },
  { key: 'inletPressure', label: 'Тиск води на вході', unit: 'бар' },
]
