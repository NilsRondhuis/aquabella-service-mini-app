import { Cell } from '../../../../components/UI/Cell'
import { cn } from '../../../../lib/cn'
import type { DictionaryRowProps } from './DictionaryRow.types'
import styles from './DictionaryRow.module.scss'

/** Dictionary row: tap to expand the editor below it. Disabled ones are grey */
export const DictionaryRow = ({ title, subtitle, isActive, isExpanded, onToggle, children }: DictionaryRowProps) => (
  <div className={cn(!isActive && styles.inactive)}>
    <div className={styles.cell}>
      <Cell
        subtitle={[isActive ? undefined : 'Вимкнено', subtitle].filter(Boolean).join(' · ') || undefined}
        after={<span className={styles.chevron}>{isExpanded ? '▴' : '✏️'}</span>}
        onClick={onToggle}
      >
        {title}
      </Cell>
    </div>
    {isExpanded && <div className={styles.editor}>{children}</div>}
  </div>
)
