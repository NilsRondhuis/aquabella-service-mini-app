import type { DictionaryErrors, MetricFormValues } from '../../dictionaryForm'

export interface MetricFieldsProps {
  values: MetricFormValues
  errors: DictionaryErrors
  /** Ключ вводиться тільки при створенні */
  isCreate: boolean
  onChange: (patch: Partial<MetricFormValues>) => void
}
