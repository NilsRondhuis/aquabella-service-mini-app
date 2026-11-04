import { cn } from '../../../lib/cn'
import type { SectionProps } from './Section.types'
import styles from './Section.module.scss'

export const Section = ({ header, footer, accent = false, children }: SectionProps) => (
  <section className={styles.section}>
    {header && <h3 className={styles.header}>{header}</h3>}
    <div className={cn(styles.content, accent && styles.accent)}>{children}</div>
    {footer && <p className={styles.footer}>{footer}</p>}
  </section>
)
