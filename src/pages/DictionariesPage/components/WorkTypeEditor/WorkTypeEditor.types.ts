import type { WorkType } from '../../../../api/types'
import type { DictionaryResult } from '../../DictionariesPage.types'

export interface WorkTypeEditorProps {
  workType: WorkType
  /** Labels of the other work types — to avoid a duplicate */
  otherLabels: string[]
  isFirst: boolean
  isLast: boolean
  isMoving: boolean
  onMove: (direction: -1 | 1) => void
  onResult: (result: DictionaryResult) => void
}
