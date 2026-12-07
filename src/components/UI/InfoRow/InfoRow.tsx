import type { InfoRowProps } from './InfoRow.types'
import styles from './InfoRow.module.scss'

/** "Label — value" row inside a Section */
export const InfoRow = ({ label, children }: InfoRowProps) => (
  <div className={styles.row}>
    <span className={styles.label}>{label}</span>
    <span className={styles.value}>{children}</span>
  </div>
)
