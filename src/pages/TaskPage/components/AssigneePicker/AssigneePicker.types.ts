export interface AssigneePickerProps {
  /** Current assignee — marked in the list */
  currentAssigneeId?: string
  disabled: boolean
  onSelect: (user: { id: string; name: string }) => void
  onCancel: () => void
}
