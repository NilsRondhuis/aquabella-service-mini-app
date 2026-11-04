import type { MetricDefinition } from '../../../../api/types'
import type { DictionaryResult } from '../../DictionariesPage.types'

export interface MetricEditorProps {
  metric: MetricDefinition
  /** Решта показників — щоб не створити дубль назви */
  others: MetricDefinition[]
  isFirst: boolean
  isLast: boolean
  isMoving: boolean
  onMove: (direction: -1 | 1) => void
  onResult: (result: DictionaryResult) => void
}
