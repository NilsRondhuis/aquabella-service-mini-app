import { Section } from '../../../../components/UI/Section'
import { formatNumber } from '../../../../lib/format'
import type { StatsSummaryProps } from './StatsSummary.types'
import styles from './StatsSummary.module.scss'

const FOOTER = 'Сума — за цінами задач (без ціни — 0). «Зараз у роботі» не залежить від місяця'

/** Підсумок місяця: виконано (вчасно / з простроченням), сума, зараз у роботі */
export const StatsSummary = ({ stats }: StatsSummaryProps) => {
  const tiles = [
    { label: 'Виконано', value: formatNumber(stats.done) },
    { label: 'Сума', value: `${formatNumber(stats.sum)} грн` },
    { label: 'Зараз у роботі', value: formatNumber(stats.inProgress) },
  ]

  return (
    <Section footer={FOOTER}>
      <dl className={styles.tiles}>
        {tiles.map(({ label, value }) => (
          <div key={label} className={styles.tile}>
            <dt className={styles.label}>{label}</dt>
            <dd className={styles.value}>{value}</dd>
          </div>
        ))}
      </dl>
      {stats.done > 0 && (
        <p className={styles.timing}>
          ✅ вчасно {stats.onTime} ·{' '}
          <span className={stats.late ? styles.late : undefined}>⚠️ з простроченням {stats.late}</span>
        </p>
      )}
    </Section>
  )
}
