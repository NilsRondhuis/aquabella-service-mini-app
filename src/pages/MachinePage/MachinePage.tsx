import { generatePath, useLocation, useNavigate, useParams } from 'react-router'
import { isApiError } from '../../api/ApiError'
import { useMachineQuery } from '../../api/queries/machines'
import { ErrorState } from '../../components/ErrorState'
import { Button } from '../../components/UI/Button'
import { Notice } from '../../components/UI/Notice'
import { Placeholder } from '../../components/UI/Placeholder'
import { Section } from '../../components/UI/Section'
import { Skeleton } from '../../components/UI/Skeleton'
import { ROUTES } from '../../constants/routes'
import { useCurrentUser } from '../../hooks/useCurrentUser'
import { getNotice } from '../../lib/navigationState'
import { ComponentsSection } from './components/ComponentsSection'
import { FinanceSection } from './components/FinanceSection'
import { LastServiceSection } from './components/LastServiceSection'
import { ServiceHistorySection } from './components/ServiceHistorySection'
import { MachineHeader } from './components/MachineHeader'
import { MeterSummarySection } from './components/MeterSummarySection'
import { MetricsSection } from './components/MetricsSection'
import { PassportSection } from './components/PassportSection'
import { SimTopUpSection } from './components/SimTopUpSection'
import { VisitPlanSection } from './components/VisitPlanSection'
import styles from './MachinePage.module.scss'

/**
 * S2 — machine card. No report here: reports are filled in only from a task (spec §5).
 * Everyone gets "Create task" (published to the group); admins also get "Edit" (with the QR code) and SIM top-ups
 */
export const MachinePage = () => {
  const { machineId = '' } = useParams()
  const navigate = useNavigate()
  const { isAdmin } = useCurrentUser()
  // "Machine created" after A2
  const notice = getNotice(useLocation().state)
  const { data: machine, error, isPending, refetch } = useMachineQuery(machineId)

  if (isPending) {
    return (
      <div className={styles.page}>
        <Section>
          <Skeleton rows={2} />
        </Section>
        <Section>
          <Skeleton rows={4} />
        </Section>
      </div>
    )
  }

  if (isApiError(error, 404)) {
    return <Placeholder fullScreen icon="🔍" title="Автомат не знайдено" description="Можливо, його видалили" />
  }

  if (error) return <ErrorState fullScreen error={error} onRetry={() => refetch()} />

  return (
    <div className={styles.page}>
      <MachineHeader machine={machine} />

      {notice && <Notice variant="success">✅ {notice}</Notice>}

      <div className={styles.actions}>
        <Button stretched onClick={() => navigate(generatePath(ROUTES.METERS, { machineId }))}>
          🔢 Лічильники
        </Button>
        {machine.isActive && (
          <Button
            stretched
            variant="secondary"
            onClick={() => navigate(generatePath(ROUTES.INCIDENT_NEW, { machineId }))}
          >
            ⚠️ Повідомити про проблему
          </Button>
        )}
        {machine.isActive && (
          <Button
            stretched
            variant="secondary"
            onClick={() => navigate(`${ROUTES.TASK_NEW}?${new URLSearchParams({ machineId })}`)}
          >
            ➕ Створити задачу
          </Button>
        )}
        {isAdmin && (
          <Button
            stretched
            variant="secondary"
            onClick={() => navigate(generatePath(ROUTES.ADMIN_MACHINE_EDIT, { machineId }))}
          >
            ✏️ Редагувати · QR-код
          </Button>
        )}
      </div>

      <VisitPlanSection machine={machine} />
      <MetricsSection machine={machine} />
      <LastServiceSection machine={machine} />
      <ServiceHistorySection machine={machine} />
      <ComponentsSection machine={machine} />
      <MeterSummarySection machine={machine} />
      <PassportSection machine={machine} />
      {isAdmin && <SimTopUpSection machine={machine} />}
      <FinanceSection machine={machine} />
    </div>
  )
}
