import type { WorkType } from '../../api/types'

export interface NewWorkTypeProps {
  /** Активні роботи — щоб не створити дубль за назвою і поставити нову в кінець списку */
  workTypes: WorkType[]
  onCreated: (workType: WorkType) => void
}
