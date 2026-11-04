import { cn } from '../../../lib/cn'
import type { CellProps } from './Cell.types'
import styles from './Cell.module.scss'

export const Cell = ({ before, after, subtitle, children, onClick }: CellProps) => {
  const content = (
    <>
      {before && <span className={styles.before}>{before}</span>}
      <span className={styles.body}>
        <span className={styles.title}>{children}</span>
        {subtitle && <span className={styles.subtitle}>{subtitle}</span>}
      </span>
      {after && <span className={styles.after}>{after}</span>}
    </>
  )

  return onClick ? (
    <button type="button" className={cn(styles.cell, styles.clickable)} onClick={onClick}>
      {content}
    </button>
  ) : (
    <div className={styles.cell}>{content}</div>
  )
}
