import { getCurrentMonth } from '../lib/format'
import { useReplaceSearchParams } from './useReplaceSearchParams'

const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/

/**
 * Stats month in the URL (?month=YYYY-MM) — "Back" from a report returns to the same month.
 * Missing, invalid or future → current month. Other params (e.g. ?tab=) are left untouched
 */
export const useMonthParam = () => {
  const [searchParams, setSearchParams] = useReplaceSearchParams()
  const current = getCurrentMonth()
  const value = searchParams.get('month')
  const month = value && MONTH_PATTERN.test(value) && value <= current ? value : current

  const setMonth = (next: string) =>
    setSearchParams((previous) => {
      const params = new URLSearchParams(previous)
      if (next === current) params.delete('month')
      else params.set('month', next)
      return params
    })

  return [month, setMonth] as const
}
