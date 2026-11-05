import { useState } from 'react'
import { getErrorText, isApiError } from '../../../../api/ApiError'
import { useUpdateUserStatusMutation, useUsersQuery } from '../../../../api/queries/users'
import type { User, UserStatus } from '../../../../api/types'
import { ErrorState } from '../../../../components/ErrorState'
import { Notice } from '../../../../components/UI/Notice'
import type { NoticeVariant } from '../../../../components/UI/Notice/Notice.types'
import { Placeholder } from '../../../../components/UI/Placeholder'
import { Section } from '../../../../components/UI/Section'
import { Skeleton } from '../../../../components/UI/Skeleton'
import { USERS_EMPTY_TEXT } from '../../../../constants/users'
import { useCurrentUser } from '../../../../hooks/useCurrentUser'
import { confirmPopup, haptic } from '../../../../lib/telegram'
import { UserRow } from '../UserRow'
import type { UsersListProps } from './UsersList.types'

type NextStatus = Exclude<UserStatus, 'pending'>

const FOOTERS: Partial<Record<UserStatus, string>> = {
  pending: 'Після підтвердження користувач отримає повідомлення в боті',
}

const getSuccessText = ({ name, status }: User, next: NextStatus) => {
  if (status === 'pending') return next === 'active' ? `${name}: заявку підтверджено` : `${name}: заявку відхилено`
  return next === 'blocked' ? `${name}: заблоковано` : `${name}: розблоковано`
}

/** Вкладка A3 з користувачами одного статусу і діями над ними */
export const UsersList = ({ status }: UsersListProps) => {
  const { user: me } = useCurrentUser()
  const { data: users, error, isPending, refetch } = useUsersQuery(status)
  const mutation = useUpdateUserStatusMutation()
  const [result, setResult] = useState<{ variant: NoticeVariant; text: string }>()

  const setStatus = async (user: User, next: NextStatus) => {
    if (user.status === 'active' && next === 'blocked') {
      const confirmed = await confirmPopup({
        title: 'Заблокувати?',
        message: `${user.name} більше не зможе брати задачі й заповнювати звіти`,
        confirmText: 'Заблокувати',
        destructive: true,
      })
      if (!confirmed) return
    }

    setResult(undefined)
    try {
      await mutation.mutateAsync({ id: user.id, status: next })
      haptic.success()
      setResult({ variant: 'success', text: `✅ ${getSuccessText(user, next)}` })
    } catch (updateError) {
      haptic.error()
      if (isApiError(updateError, 409)) {
        setResult({ variant: 'warning', text: 'Цього адміністратора змінити не можна' })
      } else if (isApiError(updateError, 404)) {
        setResult({ variant: 'warning', text: 'Користувача не знайдено — список оновлено' })
      } else {
        setResult({ variant: 'error', text: getErrorText(updateError) })
      }
    }
  }

  const renderContent = () => {
    if (isPending) return <Skeleton rows={3} />
    if (error) return <ErrorState compact error={error} onRetry={() => refetch()} />
    if (!users.length) return <Placeholder compact title={USERS_EMPTY_TEXT[status]} />

    const busyId = mutation.isPending ? mutation.variables?.id : undefined
    return users.map((user) => (
      <UserRow
        key={user.id}
        user={user}
        isSelf={user.id === me.id}
        isBusy={busyId === user.id}
        disabled={mutation.isPending}
        onSetStatus={(next) => setStatus(user, next)}
      />
    ))
  }

  return (
    <>
      {result && <Notice variant={result.variant}>{result.text}</Notice>}
      <Section footer={users?.length ? FOOTERS[status] : undefined}>{renderContent()}</Section>
    </>
  )
}
