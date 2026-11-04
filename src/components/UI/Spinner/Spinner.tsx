import { cn } from '../../../lib/cn'
import type { SpinnerProps } from './Spinner.types'
import styles from './Spinner.module.scss'

export const Spinner = ({ size = 'm', className }: SpinnerProps) => (
  <span role="status" aria-label="Завантаження" className={cn(styles.spinner, styles[size], className)} />
)
