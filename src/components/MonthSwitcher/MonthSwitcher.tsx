import { formatMonthTitle, getCurrentMonth, shiftMonth } from '../../lib/format'
import type { MonthSwitcherProps } from './MonthSwitcher.types'
import styles from './MonthSwitcher.module.scss'

/** ◀️ November 2026 ▶️ — cannot go past the current month */
export const MonthSwitcher = ({ month, onChange }: MonthSwitcherProps) => {
  const isCurrent = month >= getCurrentMonth()
  const go = (months: number) => onChange(shiftMonth(month, months))

  return (
    <div className={styles.switcher}>
      <button type="button" className={styles.arrow} aria-label="Попередній місяць" onClick={() => go(-1)}>
        ◀️
      </button>
      <span className={styles.label} aria-live="polite">
        {formatMonthTitle(month)}
      </span>
      <button
        type="button"
        className={styles.arrow}
        aria-label="Наступний місяць"
        disabled={isCurrent}
        onClick={() => go(1)}
      >
        ▶️
      </button>
    </div>
  )
}
