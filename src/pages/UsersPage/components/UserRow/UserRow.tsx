import { Button } from '../../../../components/UI/Button'
import { cn } from '../../../../lib/cn'
import { formatDate, formatPhone } from '../../../../lib/format'
import type { UserRowProps } from './UserRow.types'
import styles from './UserRow.module.scss'

/** A3 row: name, phone, @username, registration date and actions by status */
export const UserRow = ({ user, isSelf, isBusy, disabled, onSetStatus }: UserRowProps) => {
  const buttonProps = { disabled: disabled || isBusy, className: styles.button }
  const wideProps = { ...buttonProps, className: cn(styles.button, styles.wide) }

  const renderActions = () => {
    if (isSelf) return <p className={styles.self}>Це ви</p>

    switch (user.status) {
      case 'pending':
        return (
          <>
            <Button {...wideProps} loading={isBusy} onClick={() => onSetStatus('active')}>
              ✅ Підтвердити
            </Button>
            <Button {...wideProps} variant="secondary" onClick={() => onSetStatus('blocked')}>
              Відхилити
            </Button>
          </>
        )
      case 'active':
        return (
          <Button {...buttonProps} variant="destructive" loading={isBusy} onClick={() => onSetStatus('blocked')}>
            🚫 Заблокувати
          </Button>
        )
      case 'blocked':
        return (
          <Button {...buttonProps} variant="secondary" loading={isBusy} onClick={() => onSetStatus('active')}>
            Розблокувати
          </Button>
        )
    }
  }

  return (
    <div className={styles.row}>
      <p className={styles.name}>
        {user.name}
        {user.role === 'admin' && <span className={styles.role}> · адмін</span>}
      </p>
      <p className={styles.meta}>
        {user.phone && (
          <a className={styles.phone} href={`tel:+${user.phone}`}>
            {formatPhone(user.phone)}
          </a>
        )}
        {user.username && <span>@{user.username}</span>}
        <span>з {formatDate(user.createdAt)}</span>
      </p>
      <div className={styles.actions}>{renderActions()}</div>
    </div>
  )
}
