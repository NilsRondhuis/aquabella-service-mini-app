export interface IncidentSuccessProps {
  /** The form was opened from the bot (first screen) — close the app and return to the chat */
  closesApp: boolean
  onBackToMachine: () => void
}
