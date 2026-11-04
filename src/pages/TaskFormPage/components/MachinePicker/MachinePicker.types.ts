export interface MachinePickerProps {
  selectedId: string | null
  /** Відкрито з machineId (з картки або бота) — змінити не можна */
  locked: boolean
  error?: string
  onSelect: (machineId: string | null) => void
}
