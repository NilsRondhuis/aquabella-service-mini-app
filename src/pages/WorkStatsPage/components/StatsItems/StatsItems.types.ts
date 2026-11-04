import type { UserStatsItem } from '../../../../api/types'

export interface StatsItemsProps {
  items: UserStatsItem[]
  onOpen: (recordId: string) => void
}
