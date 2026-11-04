import { useId } from 'react'
import { cn } from '../../../lib/cn'
import type { InputProps } from './Input.types'
import styles from './Input.module.scss'

export const Input = ({ label, suffix, hint, warning, error, id, className, ...props }: InputProps) => {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const hintId = `${inputId}-hint`
  // Пріоритет: помилка → попередження → підказка
  const message = error || warning || hint

  return (
    <div className={cn(styles.field, className)}>
      {label && (
        <label htmlFor={inputId} className={styles.label}>
          {label}
        </label>
      )}
      <div className={cn(styles.control, warning && styles.warned, error && styles.invalid)}>
        <input
          id={inputId}
          className={styles.input}
          aria-invalid={Boolean(error)}
          aria-describedby={message ? hintId : undefined}
          {...props}
        />
        {suffix && <span className={styles.suffix}>{suffix}</span>}
      </div>
      {message && (
        <p id={hintId} className={cn(styles.hint, warning && styles.warning, error && styles.error)}>
          {message}
        </p>
      )}
    </div>
  )
}
