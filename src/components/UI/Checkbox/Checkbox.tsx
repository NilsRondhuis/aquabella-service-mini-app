import type { CheckboxProps } from './Checkbox.types'
import styles from './Checkbox.module.scss'

/** Full-width checkbox row — easy to tap with a finger */
export const Checkbox = ({ label, description, checked, onChange }: CheckboxProps) => (
  <label className={styles.row}>
    <input
      type="checkbox"
      className={styles.input}
      checked={checked}
      onChange={(event) => onChange(event.target.checked)}
    />
    <span className={styles.box} aria-hidden />
    {description ? (
      <span className={styles.text}>
        <span className={styles.label}>{label}</span>
        <span className={styles.description}>{description}</span>
      </span>
    ) : (
      <span className={styles.label}>{label}</span>
    )}
  </label>
)
