import { useNavigate } from 'react-router'
import { useWorkStatsQuery } from '../../../../api/queries/stats'
import { Cell } from '../../../../components/UI/Cell'
import { Section } from '../../../../components/UI/Section'
import { ROUTES } from '../../../../constants/routes'
import { formatMonthTitle, formatNumber, getCurrentMonth } from '../../../../lib/format'

/** S1 «Мої роботи» — підсумок поточного місяця; тап → список робіт з перемикачем місяця */
export const StatsSection = () => {
  const navigate = useNavigate()
  const month = getCurrentMonth()
  const { data: stats } = useWorkStatsQuery(undefined, month)

  const subtitle = stats
    ? `${formatMonthTitle(month)}: виконано ${stats.done} · ${formatNumber(stats.sum)} грн`
    : formatMonthTitle(month)

  return (
    <Section>
      <Cell before="📊" subtitle={subtitle} onClick={() => navigate(ROUTES.MY_STATS)}>
        Мої роботи
      </Cell>
    </Section>
  )
}
