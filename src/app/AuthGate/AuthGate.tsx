import { isApiError } from '../../api/ApiError'
import { useMeQuery } from '../../api/queries/me'
import { ErrorState } from '../../components/ErrorState'
import { Placeholder } from '../../components/UI/Placeholder'
import { Spinner } from '../../components/UI/Spinner'
import { CurrentUserContext } from '../../hooks/useCurrentUser'
import type { AuthGateProps } from './AuthGate.types'
import styles from './AuthGate.module.scss'

const OpenViaBot = () => (
  <Placeholder
    fullScreen
    icon="🤖"
    title="Відкрийте застосунок через бота"
    description="Застосунок працює тільки всередині Telegram — через кнопку меню бота AquaBella"
  />
)

/** Пускає далі тільки підтвердженого користувача (§3 ТЗ) */
export const AuthGate = ({ isTelegram, children }: AuthGateProps) => {
  const { data: user, error, isPending, refetch } = useMeQuery({ enabled: isTelegram })

  if (!isTelegram || isApiError(error, 401)) return <OpenViaBot />

  if (isApiError(error, 403)) {
    return (
      <Placeholder
        fullScreen
        icon="⏳"
        title="Доступ ще не підтверджено"
        description="Зверніться до адміністратора"
      />
    )
  }

  if (error) return <ErrorState fullScreen error={error} onRetry={() => refetch()} />

  if (isPending) {
    return (
      <div className={styles.loader}>
        <Spinner size="l" />
      </div>
    )
  }

  return <CurrentUserContext value={user}>{children}</CurrentUserContext>
}
