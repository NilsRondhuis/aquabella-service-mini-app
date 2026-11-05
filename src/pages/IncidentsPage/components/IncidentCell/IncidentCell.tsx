import { StatusDot } from '../../../../components/StatusDot'
import { Cell } from '../../../../components/UI/Cell'
import { formatDateTime } from '../../../../lib/format'
import { getLinkedMachineTitle } from '../../../../lib/machine'
import type { IncidentCellProps } from './IncidentCell.types'
import styles from './IncidentCell.module.scss'

/** Рядок A8: 🟡/🔴, автомат, хто й коли повідомив, перші рядки опису; для закритої — хто закрив */
export const IncidentCell = ({ incident, onClick }: IncidentCellProps) => (
  <Cell
    before={<StatusDot status={incident.severity} />}
    onClick={onClick}
    subtitle={
      <>
        <span className={styles.line}>
          {incident.reportedBy.name ?? 'Невідомо'} · {formatDateTime(incident.createdAt)}
        </span>
        <span className={styles.description}>{incident.description}</span>
        {incident.status === 'resolved' && (
          <span className={styles.line}>
            ✅ Закрито{incident.resolvedByName && `: ${incident.resolvedByName}`}
            {incident.resolvedByRecordId && ' (звітом)'}
          </span>
        )}
      </>
    }
    after={incident.photos.length > 0 ? `📷 ${incident.photos.length}` : undefined}
  >
    {getLinkedMachineTitle(incident.machine)}
  </Cell>
)
