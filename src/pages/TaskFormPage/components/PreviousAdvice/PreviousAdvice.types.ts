import type { AdviceKey } from '../../../../constants/task'
import type { AdviceItem } from '../../../../lib/task'

export interface PreviousAdviceProps {
  /** Non-empty items of machine.nextVisitPlan */
  items: AdviceItem[]
  selected: AdviceKey[]
  onChange: (selected: AdviceKey[]) => void
}
