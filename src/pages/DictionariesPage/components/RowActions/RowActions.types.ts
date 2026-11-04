export interface RowActionsProps {
  isFirst: boolean
  isLast: boolean
  isActive: boolean
  /** Якась дія ще виконується — решту блокуємо */
  isBusy: boolean
  onMove: (direction: -1 | 1) => void
  onToggleActive: () => void
  /** Немає — кнопки «Видалити» немає (показники тільки вимикаються) */
  onDelete?: () => void
}
