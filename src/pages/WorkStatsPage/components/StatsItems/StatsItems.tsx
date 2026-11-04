import type { UserStatsItem } from '../../../../api/types'
import { Cell } from '../../../../components/UI/Cell'
import { Placeholder } from '../../../../components/UI/Placeholder'
import { Section } from '../../../../components/UI/Section'
import { TASK_TYPE_LABELS } from '../../../../constants/task'
import { cn } from '../../../../lib/cn'
import { formatDate, formatNumber } from '../../../../lib/format'
import { getMachineTitle } from '../../../../lib/machine'
import type { StatsItemsProps } from './StatsItems.types'
import styles from './StatsItems.module.scss'

// Автомат могли видалити — тоді бекенд віддає неповні дані
const getItemMachineTitle = ({ machine }: UserStatsItem) =>
  machine.number === undefined
    ? (machine.name ?? 'Автомат видалено')
    : getMachineTitle({ number: machine.number, name: machine.name ?? '' })

/** Роботи місяця (від старих до нових): дата, автомат, тип, ціна, вчасно чи з простроченням. Тап → звіт */
export const StatsItems = ({ items, onOpen }: StatsItemsProps) => (
  <Section
    header={items.length ? `Роботи · ${items.length}` : 'Роботи'}
    footer={items.length ? 'Натисніть роботу, щоб відкрити звіт з фото' : undefined}
  >
    {items.length ? (
      items.map((item) => (
        <Cell
          key={item.recordId}
          onClick={() => onOpen(item.recordId)}
          subtitle={
            <>
              <span className={styles.line}>
                {[formatDate(item.date), item.taskType && TASK_TYPE_LABELS[item.taskType]].filter(Boolean).join(' · ')}
              </span>
              <span className={cn(styles.line, !item.onTime && styles.late)}>
                {item.onTime ? '✅ вчасно' : `⚠️ +${item.lateDays} дн.`}
              </span>
            </>
          }
          after={item.price !== null && <span className={styles.price}>{formatNumber(item.price)} грн</span>}
        >
          {getItemMachineTitle(item)}
        </Cell>
      ))
    ) : (
      <Placeholder compact title="За цей місяць робіт немає" />
    )}
  </Section>
)
