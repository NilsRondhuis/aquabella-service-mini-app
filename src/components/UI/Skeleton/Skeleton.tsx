import type { SkeletonProps } from './Skeleton.types'
import styles from './Skeleton.module.scss'

/** Заглушка списку на час завантаження — в розмір Cell */
export const Skeleton = ({ rows = 3 }: SkeletonProps) => (
  <div aria-busy="true" aria-label="Завантаження">
    {Array.from({ length: rows }, (_, index) => (
      <div key={index} className={styles.row}>
        <span className={styles.title} />
        <span className={styles.subtitle} />
      </div>
    ))}
  </div>
)
