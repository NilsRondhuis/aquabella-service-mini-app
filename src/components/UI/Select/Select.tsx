import { useId } from 'react'
import { cn } from '../../../lib/cn'
import type { SelectProps } from './Select.types'
import styles from './Select.module.scss'

/** Нативний select — на телефоні відкриває системний список */
export const Select = ({ label, options, id, className, ...props }: SelectProps) => {
  const generatedId = useId()
  const selectId = id ?? generatedId

  return (
    <div className={cn(styles.field, className)}>
      {label && (
        <label htmlFor={selectId} className={styles.label}>
          {label}
        </label>
      )}
      <select id={selectId} className={styles.select} {...props}>
        {options.map(({ value, label: optionLabel }) => (
          <option key={value} value={value}>
            {optionLabel}
          </option>
        ))}
      </select>
    </div>
  )
}
