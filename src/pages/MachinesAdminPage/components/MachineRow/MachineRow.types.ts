import type { Machine } from '../../../../api/types'

export interface MachineRowProps {
  machine: Machine
  isExpanded: boolean
  isDeleting: boolean
  onToggle: () => void
  onOpen: () => void
  onEdit: () => void
  onDelete: () => void
}
