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
 * A3 — servicers: requests, active, blocked and "Monthly work".
 * Without ?tab= opens on requests if there are any, otherwise on active users (spec §4)
 */
export const UsersPage = () => {
  const [searchParams, setSearchParams] = useReplaceSearchParams()
  const tabParam = USER_TABS.find((value) => value === searchParams.get('tab'))
  const pending = useUsersQuery('pending')

  // Requests failed to load — do not block the screen, open active users
  const autoTab: UserTab | undefined = pending.isError
    ? 'active'
    : pending.data && (pending.data.length ? 'pending' : 'active')
  const tab = tabParam ?? autoTab

  // Persist the auto-selected tab in the URL: after the last request is approved the tab will not jump
  useEffect(() => {
    if (!tabParam && autoTab) setSearchParams({ tab: autoTab })
  }, [tabParam, autoTab, setSearchParams])

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Сервісанти</h1>

      <Tabs
        label="Сервісанти"
        value={tab ?? 'pending'}
        // replace: switching tabs does not add BackButton steps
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
