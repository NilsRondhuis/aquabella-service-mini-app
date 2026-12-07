import type { MetricDefinition } from '../../../../api/types'
import type { DictionaryResult } from '../../DictionariesPage.types'

export interface MetricEditorProps {
  metric: MetricDefinition
  /** The other metrics — to avoid a duplicate label */
  others: MetricDefinition[]
  isFirst: boolean
  isLast: boolean
  isMoving: boolean
  onMove: (direction: -1 | 1) => void
  onResult: (result: DictionaryResult) => void
}
