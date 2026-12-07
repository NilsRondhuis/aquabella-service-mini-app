import { generatePath, useNavigate, useParams } from 'react-router'
import { isApiError } from '../../api/ApiError'
import { useWorkStatsQuery } from '../../api/queries/stats'
import { ErrorState } from '../../components/ErrorState'
import { MonthSwitcher } from '../../components/MonthSwitcher'
import { Placeholder } from '../../components/UI/Placeholder'
import { Section } from '../../components/UI/Section'
import { Skeleton } from '../../components/UI/Skeleton'
import { ROUTES } from '../../constants/routes'
import { useMonthParam } from '../../hooks/useMonthParam'
import { cn } from '../../lib/cn'
import { StatsItems } from './components/StatsItems'
import { StatsSummary } from './components/StatsSummary'
import styles from './WorkStatsPage.module.scss'

/**
 * Monthly work: "My work" (S1, no userId) or a servicer's work for the admin (A3, with userId).
 * Summary, month switcher and report list; tap → report with photos
 */
export const WorkStatsPage = () => {
  const { userId } = useParams()
  const navigate = useNavigate()
  const [month, setMonth] = useMonthParam()
  const { data: stats, error, isPending, isPlaceholderData, refetch } = useWorkStatsQuery(userId, month)

  if (isApiError(error, 404)) return <Placeholder fullScreen icon="🔍" title="Виконавця не знайдено" />

  const renderContent = () => {
    if (isPending) {
      return (
        <Section>
          <Skeleton rows={4} />
        </Section>
      )
    }
    if (error) return <ErrorState error={error} onRetry={() => refetch()} />

    return (
      <div className={cn(styles.content, isPlaceholderData && styles.loading)}>
        <StatsSummary stats={stats} />
        <StatsItems
          items={stats.items}
          onOpen={(recordId) => navigate(generatePath(ROUTES.SERVICE_RECORD, { recordId }))}
        />
      </div>
    )
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>{userId ? (stats?.user.name ?? 'Роботи виконавця') : 'Мої роботи'}</h1>
        {userId && <p className={styles.subtitle}>Роботи за місяць</p>}
      </header>
      <MonthSwitcher month={month} onChange={setMonth} />
      {renderContent()}
    </div>
  )
}
