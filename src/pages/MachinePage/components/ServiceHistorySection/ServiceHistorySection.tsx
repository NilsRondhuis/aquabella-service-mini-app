import { generatePath, useNavigate } from 'react-router'
import { useDictionaryMaps } from '../../../../api/queries/dictionaries'
import { useMachineServiceRecordsQuery } from '../../../../api/queries/serviceRecords'
import { ErrorState } from '../../../../components/ErrorState'
import { StatusDot } from '../../../../components/StatusDot'
import { Cell } from '../../../../components/UI/Cell'
import { Placeholder } from '../../../../components/UI/Placeholder'
import { Section } from '../../../../components/UI/Section'
import { Skeleton } from '../../../../components/UI/Skeleton'
import { ROUTES } from '../../../../constants/routes'
import { formatDate } from '../../../../lib/format'
import type { MachineSectionProps } from '../../MachinePage.types'

/** The machine's last 3 reports; full history lives in Google Sheets */
export const ServiceHistorySection = ({ machine }: MachineSectionProps) => {
  const navigate = useNavigate()
  const { workTypes } = useDictionaryMaps()
  const { data: records, error, isPending, refetch } = useMachineServiceRecordsQuery(machine.id)

  const renderContent = () => {
    if (isPending) return <Skeleton rows={2} />
    if (error) return <ErrorState compact error={error} onRetry={() => refetch()} />
    if (!records.length) return <Placeholder compact title="Звітів ще не було" />

    return records.map((record) => (
      <Cell
        key={record.id}
        before={<StatusDot status={record.status} />}
        subtitle={record.works.map(({ key = '' }) => workTypes.get(key)?.label ?? key).join(', ') || undefined}
        after={record.photos.length ? `📷 ${record.photos.length}` : undefined}
        onClick={() => navigate(generatePath(ROUTES.SERVICE_RECORD, { recordId: record.id }))}
      >
        {formatDate(record.createdAt)} · {record.servicer.name}
      </Cell>
    ))
  }

  return <Section header="Історія звітів">{renderContent()}</Section>
}
