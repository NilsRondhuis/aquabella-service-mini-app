import { useEffect } from 'react'
import { useUsersQuery } from '../../api/queries/users'
import { Section } from '../../components/UI/Section'
import { Skeleton } from '../../components/UI/Skeleton'
import { Tabs } from '../../components/UI/Tabs'
import { USER_TAB_LABELS, USER_TABS, type UserTab } from '../../constants/users'
import { useReplaceSearchParams } from '../../hooks/useReplaceSearchParams'
import { StatsTab } from './components/StatsTab'
import { UsersList } from './components/UsersList'
import styles from './UsersPage.module.scss'

/**
 * A3 — сервісанти: заявки, активні, заблоковані й «Роботи за місяць».
 * Без ?tab= відкривається на заявках, якщо вони є, інакше на активних (§4 ТЗ)
 */
export const UsersPage = () => {
  const [searchParams, setSearchParams] = useReplaceSearchParams()
  const tabParam = USER_TABS.find((value) => value === searchParams.get('tab'))
  const pending = useUsersQuery('pending')

  // Помилка заявок — не блокуємо екран, відкриваємо активних
  const autoTab: UserTab | undefined = pending.isError
    ? 'active'
    : pending.data && (pending.data.length ? 'pending' : 'active')
  const tab = tabParam ?? autoTab

  // Автовибір фіксуємо в адресі: після останньої підтвердженої заявки вкладка не перескочить
  useEffect(() => {
    if (!tabParam && autoTab) setSearchParams({ tab: autoTab })
  }, [tabParam, autoTab, setSearchParams])

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Сервісанти</h1>

      <Tabs
        label="Сервісанти"
        value={tab ?? 'pending'}
        // replace: перемикання вкладок не додає кроків для BackButton
        onChange={(next) => setSearchParams({ tab: next })}
        items={USER_TABS.map((value) => ({
          value,
          label: USER_TAB_LABELS[value],
          count: value === 'pending' && pending.data?.length ? pending.data.length : undefined,
        }))}
      />

      {!tab && (
        <Section>
          <Skeleton rows={3} />
        </Section>
      )}
      {tab === 'stats' && <StatsTab />}
      {tab && tab !== 'stats' && <UsersList key={tab} status={tab} />}
    </div>
  )
}
