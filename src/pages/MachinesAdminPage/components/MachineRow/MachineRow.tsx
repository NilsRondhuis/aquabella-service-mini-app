import { StatusDot } from '../../../../components/StatusDot'
import { Button } from '../../../../components/UI/Button'
import { Cell } from '../../../../components/UI/Cell'
import { cn } from '../../../../lib/cn'
import { getMachineTitle } from '../../../../lib/machine'
import type { MachineRowProps } from './MachineRow.types'
import styles from './MachineRow.module.scss'

/** Рядок A1: тап — картка, «⋯» — дії «Редагувати» / «Видалити» */
export const MachineRow = ({ machine, isExpanded, isDeleting, onToggle, onOpen, onEdit, onDelete }: MachineRowProps) => (
  <div className={cn(styles.row, !machine.isActive && styles.inactive)}>
    <div className={styles.main}>
      <Cell
        before={<StatusDot status={machine.status} />}
        subtitle={machine.isActive ? undefined : 'Вимкнений'}
        onClick={onOpen}
      >
        {getMachineTitle(machine)}
      </Cell>
      <button
        type="button"
        className={styles.more}
        aria-label={`Дії з автоматом №${machine.number}`}
        aria-expanded={isExpanded}
        onClick={onToggle}
      >
        ⋯
      </button>
    </div>
    {isExpanded && (
      <div className={styles.actions}>
        <Button variant="secondary" onClick={onEdit}>
          ✏️ Редагувати
        </Button>
        <Button variant="destructive" loading={isDeleting} onClick={onDelete}>
          🗑 Видалити
        </Button>
      </div>
    )}
  </div>
)
