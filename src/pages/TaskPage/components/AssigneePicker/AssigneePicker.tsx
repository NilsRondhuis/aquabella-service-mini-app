import { useUsersQuery } from '../../../../api/queries/users'
import { ErrorState } from '../../../../components/ErrorState'
import { Button } from '../../../../components/UI/Button'
import { Cell } from '../../../../components/UI/Cell'
import { Placeholder } from '../../../../components/UI/Placeholder'
import { Section } from '../../../../components/UI/Section'
import { Skeleton } from '../../../../components/UI/Skeleton'
import { ROLE_LABELS } from '../../../../constants/roles'
import type { AssigneePickerProps } from './AssigneePicker.types'
import styles from './AssigneePicker.module.scss'

/** Вибір виконавця: активні користувачі (адмін теж може виконувати) */
export const AssigneePicker = ({ currentAssigneeId, disabled, onSelect, onCancel }: AssigneePickerProps) => {
  const { data: users, error, isPending, refetch } = useUsersQuery('active')

  const renderContent = () => {
    if (isPending) return <Skeleton rows={3} />
    if (error) return <ErrorState compact error={error} onRetry={() => refetch()} />
    if (!users.length) return <Placeholder compact title="Активних користувачів немає" />

    return users.map((user) => {
      const isCurrent = user.id === currentAssigneeId
      return (
        <Cell
          key={user.id}
          subtitle={[ROLE_LABELS[user.role], user.username && `@${user.username}`].filter(Boolean).join(' · ')}
          after={isCurrent ? 'зараз' : undefined}
          onClick={disabled || isCurrent ? undefined : () => onSelect(user)}
        >
          {user.name}
        </Cell>
      )
    })
  }

  return (
    <div className={styles.picker}>
      <Section header="Кому призначити">{renderContent()}</Section>
      <div className={styles.actions}>
        <Button variant="secondary" stretched onClick={onCancel}>
          Скасувати вибір
        </Button>
      </div>
    </div>
  )
}
