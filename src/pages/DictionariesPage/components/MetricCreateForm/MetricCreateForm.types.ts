import type { MetricDefinition } from '../../../../api/types'
import type { MetricFormValues } from '../../dictionaryForm'
import type { DictionaryResult } from '../../DictionariesPage.types'

export interface MetricCreateFormProps {
  /** Empty form or a preset (default metric) */
  initialValues: MetricFormValues
  /** All metrics, including disabled ones — for key and order checks */
  metrics: MetricDefinition[]
  onCancel: () => void
  onCreated: (result: DictionaryResult) => void
}
