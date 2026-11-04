import { cn } from '../../../lib/cn'
import { Spinner } from '../Spinner'
import type { ButtonProps } from './Button.types'
import styles from './Button.module.scss'

export const Button = ({
  variant = 'primary',
  stretched = false,
  loading = false,
  disabled,
  className,
  children,
  type = 'button',
  ...props
}: ButtonProps) => (
  <button
    type={type}
    className={cn(styles.button, styles[variant], stretched && styles.stretched, className)}
    disabled={disabled || loading}
    {...props}
  >
    {loading ? <Spinner size="s" /> : children}
  </button>
)
