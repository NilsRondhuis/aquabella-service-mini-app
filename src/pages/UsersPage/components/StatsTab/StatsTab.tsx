import { generatePath, useNavigate } from 'react-router'
import { useStatsOverviewQuery } from '../../../../api/queries/stats'
import { ErrorState } from '../../../../components/ErrorState'
import { MonthSwitcher } from '../../../../components/MonthSwitcher'
import { Cell } from '../../../../components/UI/Cell'
import { Placeholder } from '../../../../components/UI/Placeholder'
import { Section } from '../../../../components/UI/Section'
import { Skeleton } from '../../../../components/UI/Skeleton'
import { ROUTES } from '../../../../constants/routes'
import { useMonthParam } from '../../../../hooks/useMonthParam'
import { cn } from '../../../../lib/cn'
import { formatNumber, getCurrentMonth } from '../../../../lib/format'
import styles from './StatsTab.module.scss'

/**
 * A3 "Monthly work": all active assignees — servicers and admins — with totals.
 * Whoever did more is higher (sorted by the backend). Tap → that person's work for the same month
 */
export const StatsTab = () => {
  const navigate = useNavigate()
  const [month, setMonth] = useMonthParam()
  const { data, error, isPending, isPlaceholderData, refetch } = useStatsOverviewQuery(month)

  const openUser = (userId: string) =>
    navigate({
      pathname: generatePath(ROUTES.ADMIN_USER_STATS, { userId }),
      search: month === getCurrentMonth() ? '' : `?month=${month}`,
    })

  const renderContent = () => {
    if (isPending) return <Skeleton rows={3} />
    if (error) return <ErrorState compact error={error} onRetry={() => refetch()} />
    if (!data.items.length) return <Placeholder compact title="Активних виконавців немає" />

    return data.items.map(({ user: { id, name, role }, done, sum, inProgress }, index) => (
      <Cell
        key={id ?? index}
        subtitle={`Виконано ${done} · зараз у роботі ${inProgress}`}
        after={<span className={styles.sum}>{formatNumber(sum)} грн</span>}
        onClick={id ? () => openUser(id) : undefined}
      >
        {name ?? 'Без імені'}
        {role === 'admin' && <span className={styles.role}> · адмін</span>}
      </Cell>
    ))
  }

  const total = data?.items.reduce(
    (result, item) => ({ done: result.done + item.done, sum: result.sum + item.sum }),
    { done: 0, sum: 0 },
  )

  return (
    <>
      <MonthSwitcher month={month} onChange={setMonth} />
      <div className={cn(isPlaceholderData && styles.loading)}>
        <Section
          header="Роботи за місяць"
          footer={total?.done ? `Разом: виконано ${total.done} · ${formatNumber(total.sum)} грн` : undefined}
        >
          {renderContent()}
        </Section>
      </div>
    </>
  )
}
