import { cn } from '../../../lib/cn'
import type { PlaceholderProps } from './Placeholder.types'
import styles from './Placeholder.module.scss'

export const Placeholder = ({
  icon,
  title,
  description,
  action,
  fullScreen = false,
  compact = false,
}: PlaceholderProps) => (
  <div className={cn(styles.placeholder, fullScreen && styles.fullScreen, compact && styles.compact)}>
    {icon && <div className={styles.icon}>{icon}</div>}
    <h2 className={styles.title}>{title}</h2>
    {description && <p className={styles.description}>{description}</p>}
    {action && <div className={styles.action}>{action}</div>}
  </div>
)
