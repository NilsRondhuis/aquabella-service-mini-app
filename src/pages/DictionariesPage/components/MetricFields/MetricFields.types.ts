import type { DictionaryErrors, MetricFormValues } from '../../dictionaryForm'

export interface MetricFieldsProps {
  values: MetricFormValues
  errors: DictionaryErrors
  /** The key is entered only on create */
  isCreate: boolean
  onChange: (patch: Partial<MetricFormValues>) => void
}
