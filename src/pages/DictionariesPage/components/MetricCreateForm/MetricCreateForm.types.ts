import type { MetricDefinition } from '../../../../api/types'
import type { MetricFormValues } from '../../dictionaryForm'
import type { DictionaryResult } from '../../DictionariesPage.types'

export interface MetricCreateFormProps {
  /** Порожня форма або заготовка (типовий показник) */
  initialValues: MetricFormValues
  /** Усі показники, включно з вимкненими — для перевірки ключа й порядку */
  metrics: MetricDefinition[]
  onCancel: () => void
  onCreated: (result: DictionaryResult) => void
}
