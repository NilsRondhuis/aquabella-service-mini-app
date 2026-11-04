import { MACHINE_STATUS_LABELS, toStatusKey } from '../../constants/machine'
import { cn } from '../../lib/cn'
import type { StatusDotProps } from './StatusDot.types'
import styles from './StatusDot.module.scss'

export const StatusDot = ({ status, withLabel = false }: StatusDotProps) => {
  const key = toStatusKey(status)
  const label = MACHINE_STATUS_LABELS[key]

  return (
    <span className={styles.status} title={label}>
      {withLabel ? (
        <>
          <span className={cn(styles.dot, styles[key])} aria-hidden />
          <span>{label}</span>
        </>
      ) : (
        <span className={cn(styles.dot, styles[key])} role="img" aria-label={label} />
      )}
    </span>
  )
}
