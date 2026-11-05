import { useSettingsQuery } from '../../api/queries/settings'
import { ErrorState } from '../../components/ErrorState'
import { Section } from '../../components/UI/Section'
import { Skeleton } from '../../components/UI/Skeleton'
import { SettingsForm } from './components/SettingsForm'
import styles from './SettingsPage.module.scss'

/** A5 — налаштування нагадувань і дедлайну задачі за замовчуванням (адмін) */
export const SettingsPage = () => {
  const { data: settings, error, isPending, refetch } = useSettingsQuery()

  const renderContent = () => {
    if (isPending) {
      return (
        <Section>
          <Skeleton rows={3} />
        </Section>
      )
    }
    if (error) return <ErrorState error={error} onRetry={() => refetch()} />
    return <SettingsForm settings={settings} />
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Налаштування</h1>
      {renderContent()}
    </div>
  )
}
