export interface IncidentSuccessProps {
  /** Форму відкрили з бота (першим екраном) — закриваємо застосунок і повертаємо в чат */
  closesApp: boolean
  onBackToMachine: () => void
}
