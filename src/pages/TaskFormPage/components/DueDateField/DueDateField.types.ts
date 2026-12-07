export interface DueDateFieldProps {
  /** 'YYYY-MM-DD' */
  value: string
  /** settings.defaultDueDays — the third preset; undefined while settings are loading */
  defaultDueDays: number | undefined
  error?: string
  onChange: (date: string) => void
}
