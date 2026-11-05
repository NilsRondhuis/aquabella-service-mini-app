import { generatePath, useNavigate } from 'react-router'
import { useIncidentsQuery } from '../../api/queries/incidents'
import { ErrorState } from '../../components/ErrorState'
import { Placeholder } from '../../components/UI/Placeholder'
import { Section } from '../../components/UI/Section'
import { Skeleton } from '../../components/UI/Skeleton'
import { Tabs } from '../../components/UI/Tabs'
import { INCIDENT_TAB_LABELS, INCIDENT_TABS } from '../../constants/incident'
import { ROUTES } from '../../constants/routes'
import { useReplaceSearchParams } from '../../hooks/useReplaceSearchParams'
import { IncidentCell } from './components/IncidentCell'
import styles from './IncidentsPage.module.scss'

const FOOTERS = {
  open: 'Відкриті проблеми автомата закриваються автоматично наступним сервісним звітом по ньому',
  resolved: 'Останні 100 закритих',
} as const

const EMPTY_TEXT = {
  open: 'Відкритих проблем немає',
  resolved: 'Закритих проблем ще немає',
} as const

/** A8 — проблеми, про які повідомили сервісанти (S5 або бот). Тап → деталі */
export const IncidentsPage = () => {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useReplaceSearchParams()
  const tab = INCIDENT_TABS.find((value) => value === searchParams.get('status')) ?? 'open'

  // Лічильник відкритих — у вкладці; той самий запит, що й список «Відкриті»
  const openIncidents = useIncidentsQuery('open')
  const { data: incidents, error, isPending, refetch } = useIncidentsQuery(tab)

  const renderContent = () => {
    if (isPending) return <Skeleton rows={3} />
    if (error) return <ErrorState compact error={error} onRetry={() => refetch()} />
    if (!incidents.length) return <Placeholder compact title={EMPTY_TEXT[tab]} />

    return incidents.map((incident) => (
      <IncidentCell
        key={incident.id}
        incident={incident}
        onClick={() => navigate(generatePath(ROUTES.ADMIN_INCIDENT, { incidentId: incident.id }))}
      />
    ))
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Проблеми</h1>

      <Tabs
        label="Статус проблем"
        value={tab}
        // replace: перемикання вкладок не додає кроків для BackButton
        onChange={(status) => setSearchParams({ status })}
        items={INCIDENT_TABS.map((value) => ({
          value,
          label: INCIDENT_TAB_LABELS[value],
          count: value === 'open' ? openIncidents.data?.length : undefined,
        }))}
      />

      <Section footer={FOOTERS[tab]}>{renderContent()}</Section>
    </div>
  )
}
