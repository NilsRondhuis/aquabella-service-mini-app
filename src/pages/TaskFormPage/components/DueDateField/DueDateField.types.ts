export interface DueDateFieldProps {
  /** 'YYYY-MM-DD' */
  value: string
  /** settings.defaultDueDays — третій пресет; undefined, поки налаштування вантажаться */
  defaultDueDays: number | undefined
  error?: string
  onChange: (date: string) => void
}
