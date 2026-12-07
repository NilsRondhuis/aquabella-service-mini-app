export interface MachinePickerProps {
  selectedId: string | null
  /** Opened with machineId (from the card or the bot) — cannot be changed */
  locked: boolean
  error?: string
  onSelect: (machineId: string | null) => void
}
