import { useSearchParams } from 'react-router'
import { getCurrentMonth } from '../lib/format'

const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/

/**
 * Місяць статистики в адресі (?month=YYYY-MM) — «Назад» зі звіту повертає на той самий місяць.
 * Без параметра, невалідний чи майбутній — поточний
 */
export const useMonthParam = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const current = getCurrentMonth()
  const value = searchParams.get('month')
  const month = value && MONTH_PATTERN.test(value) && value <= current ? value : current

  const setMonth = (next: string) => setSearchParams(next === current ? {} : { month: next }, { replace: true })

  return [month, setMonth] as const
}
