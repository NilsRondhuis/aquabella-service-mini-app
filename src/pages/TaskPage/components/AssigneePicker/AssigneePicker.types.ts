export interface AssigneePickerProps {
  /** Поточний виконавець — позначається в списку */
  currentAssigneeId?: string
  disabled: boolean
  onSelect: (user: { id: string; name: string }) => void
  onCancel: () => void
}
