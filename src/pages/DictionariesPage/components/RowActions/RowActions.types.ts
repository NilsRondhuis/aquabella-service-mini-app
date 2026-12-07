export interface RowActionsProps {
  isFirst: boolean
  isLast: boolean
  isActive: boolean
  /** Some action is still running — block the rest */
  isBusy: boolean
  onMove: (direction: -1 | 1) => void
  onToggleActive: () => void
  /** Absent — no "Delete" button (metrics can only be disabled) */
  onDelete?: () => void
}
