import { useDictionaryMaps } from '../../../../api/queries/dictionaries'
import { InfoRow } from '../../../../components/UI/InfoRow'
import { Section } from '../../../../components/UI/Section'
import { ADVICE_LABELS, TASK_TYPE_LABELS } from '../../../../constants/task'
import { useCurrentUser } from '../../../../hooks/useCurrentUser'
import { formatIsoDate, formatNumber, parseDecimal } from '../../../../lib/format'
import { formatMetricValue, getMachineTitle } from '../../../../lib/machine'
import { getAdviceItems } from '../../../../lib/task'
import type { TaskPreviewProps } from './TaskPreview.types'
import styles from './TaskPreview.module.scss'

/** How the task will look in the servicers' group (spec §6, A7) */
export const TaskPreview = ({ values, machine }: TaskPreviewProps) => {
  const { metrics, workTypes } = useDictionaryMaps()
  const { user } = useCurrentUser()
  const price = values.price.trim() ? parseDecimal(values.price) : null
  const advice = getAdviceItems(machine.nextVisitPlan, metrics).filter((item) => values.advice.includes(item.key))

  return (
    <Section header="👀 Так задача виглядатиме в групі" accent>
      <InfoRow label="Автомат">{getMachineTitle(machine)}</InfoRow>
      <InfoRow label="Тип">{values.type && TASK_TYPE_LABELS[values.type]}</InfoRow>
      <InfoRow label="Дедлайн">до {formatIsoDate(values.dueDate)}, 23:59</InfoRow>
      {price !== null && <InfoRow label="Оплата">{formatNumber(price)} грн</InfoRow>}
      <InfoRow label="Роботи">
        <ul className={styles.list}>
          {values.works.map((key) => (
            <li key={key}>{workTypes.get(key)?.label ?? key}</li>
          ))}
        </ul>
      </InfoRow>
      {values.note.trim() && <InfoRow label="Коментар">{values.note.trim()}</InfoRow>}
      {machine.lastMetrics.length > 0 && (
        <InfoRow label="Останні показники">
          {machine.lastMetrics
            .map(({ key, value }) => {
              const definition = metrics.get(key)
              return `${definition?.label ?? key}: ${formatMetricValue(value, definition?.unit)}`
            })
            .join('\n')}
        </InfoRow>
      )}
      {advice.length > 0 && (
        <InfoRow label="Попередній сервісант радить">
          {advice.map((item) => `${ADVICE_LABELS[item.key]}: ${item.text}`).join('\n')}
        </InfoRow>
      )}
      {/* In the group, "Created by: …" is at the bottom of the post */}
      {user.name && <InfoRow label="Створив">{user.name}</InfoRow>}
    </Section>
  )
}
