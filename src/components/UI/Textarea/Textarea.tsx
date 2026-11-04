import { useId } from 'react'
import { cn } from '../../../lib/cn'
import type { TextareaProps } from './Textarea.types'
import styles from './Textarea.module.scss'

export const Textarea = ({ label, error, id, className, rows = 3, ...props }: TextareaProps) => {
  const generatedId = useId()
  const textareaId = id ?? generatedId

  return (
    <div className={cn(styles.field, className)}>
      {label && (
        <label htmlFor={textareaId} className={styles.label}>
          {label}
        </label>
      )}
      <textarea
        id={textareaId}
        rows={rows}
        className={cn(styles.textarea, error && styles.invalid)}
        aria-invalid={Boolean(error)}
        {...props}
      />
      {error && <p className={styles.error}>{error}</p>}
    </div>
  )
}
