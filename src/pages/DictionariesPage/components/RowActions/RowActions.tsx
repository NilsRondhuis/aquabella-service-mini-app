import { Button } from '../../../../components/UI/Button'
import type { RowActionsProps } from './RowActions.types'
import styles from './RowActions.module.scss'

/** Order in forms, disabling and deleting an entry */
export const RowActions = ({
  isFirst,
  isLast,
  isActive,
  isBusy,
  onMove,
  onToggleActive,
  onDelete,
}: RowActionsProps) => (
  <div className={styles.actions}>
    <div className={styles.order}>
      <Button variant="secondary" disabled={isFirst || isBusy} aria-label="Вище у списку" onClick={() => onMove(-1)}>
        ↑ Вище
      </Button>
      <Button variant="secondary" disabled={isLast || isBusy} aria-label="Нижче у списку" onClick={() => onMove(1)}>
        ↓ Нижче
      </Button>
    </div>
    <Button variant="secondary" disabled={isBusy} onClick={onToggleActive}>
      {isActive ? '⏸ Вимкнути' : '▶️ Увімкнути'}
    </Button>
    {onDelete && (
      <Button variant="destructive" disabled={isBusy} onClick={onDelete}>
        🗑 Видалити
      </Button>
    )}
  </div>
)
