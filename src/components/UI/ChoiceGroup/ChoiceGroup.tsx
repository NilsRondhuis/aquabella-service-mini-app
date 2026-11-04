import { cn } from '../../../lib/cn'
import type { ChoiceGroupProps } from './ChoiceGroup.types'
import styles from './ChoiceGroup.module.scss'

/** Вибір одного з кількох варіантів великими кнопками (radiogroup) */
export const ChoiceGroup = <T extends string>({ label, options, value, onChange, error }: ChoiceGroupProps<T>) => (
  <div className={styles.field}>
    <span className={styles.label}>{label}</span>
    <div className={styles.options} role="radiogroup" aria-label={label} aria-invalid={Boolean(error)}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={option.value === value}
          className={cn(styles.option, option.value === value && styles.selected, error && styles.invalid)}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
    {error && <p className={styles.error}>{error}</p>}
  </div>
)
