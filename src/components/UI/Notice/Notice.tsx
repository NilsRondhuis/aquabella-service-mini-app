import { cn } from '../../../lib/cn'
import type { NoticeProps } from './Notice.types'
import styles from './Notice.module.scss'

/** Inline page message: action result, warning */
export const Notice = ({ variant, children }: NoticeProps) => (
  <p className={cn(styles.notice, styles[variant])} role={variant === 'error' ? 'alert' : 'status'}>
    {children}
  </p>
)
