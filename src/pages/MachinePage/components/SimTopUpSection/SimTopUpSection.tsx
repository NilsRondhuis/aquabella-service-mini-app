import { InfoRow } from '../../../../components/UI/InfoRow'
import { Section } from '../../../../components/UI/Section'
import { SIM_KEYS, SIM_TITLES, SIM_TOP_UP_WARNING_DAYS } from '../../../../constants/machine'
import { cn } from '../../../../lib/cn'
import { daysUntil, formatDate, pluralDays } from '../../../../lib/format'
import type { MachineSectionProps } from '../../MachinePage.types'
import styles from './SimTopUpSection.module.scss'

const getDueText = (days: number) => {
  if (days < 0) return `прострочено на ${pluralDays(-days)}`
  if (days === 0) return 'сьогодні'
  return `через ${pluralDays(days)}`
}

/** SIM top-ups — only admins see the dates (the backend does not return them to others) */
export const SimTopUpSection = ({ machine }: MachineSectionProps) => {
  const sims = SIM_KEYS.filter((key) => machine[key].toppedUpAt || machine[key].nextTopUpAt)
  if (!sims.length) return null

  return (
    <Section header="Поповнення SIM" footer="Нагадування приходить у бот за 2 дні до наступного поповнення">
      {sims.map((key) => {
        const { toppedUpAt, nextTopUpAt } = machine[key]
        const days = nextTopUpAt ? daysUntil(nextTopUpAt) : null
        const urgent = days !== null && days <= SIM_TOP_UP_WARNING_DAYS

        return (
          <InfoRow key={key} label={SIM_TITLES[key]}>
            {[toppedUpAt && `поповнено ${formatDate(toppedUpAt)}`, nextTopUpAt && `наступне ${formatDate(nextTopUpAt)}`]
              .filter(Boolean)
              .join(' · ')}
            {days !== null && (
              <span className={cn(styles.due, urgent && styles.urgent, days < 0 && styles.overdue)}>
                {getDueText(days)}
              </span>
            )}
          </InfoRow>
        )
      })}
    </Section>
  )
}
