import { cn } from '../../../lib/cn'
import type { TabsProps } from './Tabs.types'
import styles from './Tabs.module.scss'

/** Вкладки з горизонтальною прокруткою — 4 вкладки не влазять у 360 px */
export const Tabs = <T extends string>({ items, value, onChange, label }: TabsProps<T>) => (
  <div className={styles.tabs} role="tablist" aria-label={label}>
    {items.map((item) => (
      <button
        key={item.value}
        type="button"
        role="tab"
        aria-selected={item.value === value}
        className={cn(styles.tab, item.value === value && styles.active)}
        onClick={() => onChange(item.value)}
      >
        {item.label}
        {item.count !== undefined && <span className={styles.count}>{item.count}</span>}
      </button>
    ))}
  </div>
)
