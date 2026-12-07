import { useParams } from 'react-router'
import { isApiError } from '../../api/ApiError'
import { useMachineQuery } from '../../api/queries/machines'
import { ErrorState } from '../../components/ErrorState'
import { Placeholder } from '../../components/UI/Placeholder'
import { Section } from '../../components/UI/Section'
import { Skeleton } from '../../components/UI/Skeleton'
import { MachineForm } from './components/MachineForm'

/** A2: /admin/machines/new — create, /admin/machines/:machineId — edit */
export const MachineFormPage = () => {
  const { machineId = '' } = useParams()
  const { data: machine, error, isPending, refetch } = useMachineQuery(machineId)

  if (!machineId) return <MachineForm />

  if (isApiError(error, 404)) return <Placeholder fullScreen icon="🔍" title="Автомат не знайдено" />
  if (error) return <ErrorState fullScreen error={error} onRetry={() => refetch()} />
  if (isPending) {
    return (
      <Section>
        <Skeleton rows={6} />
      </Section>
    )
  }

  // key: a different machine means a fresh form with its values
  return <MachineForm key={machine.id} machine={machine} />
}
