import type { SwitchProps } from './Switch.types'
import styles from './Switch.module.scss'

/** Перемикач: весь рядок клікабельний, під капотом — checkbox */
export const Switch = ({ label, description, checked, onChange }: SwitchProps) => (
  <label className={styles.row}>
    <span className={styles.text}>
      <span>{label}</span>
      {description && <span className={styles.description}>{description}</span>}
    </span>
    <input
      type="checkbox"
      role="switch"
      className={styles.input}
      checked={checked}
      onChange={(event) => onChange(event.target.checked)}
    />
    <span className={styles.track} aria-hidden />
  </label>
)
