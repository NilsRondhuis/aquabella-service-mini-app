import { useState } from 'react'
import { useParams } from 'react-router'
import { isApiError } from '../../api/ApiError'
import { useMachineQuery } from '../../api/queries/machines'
import { useMeterReadingsQuery } from '../../api/queries/meterReadings'
import type { MeterReading } from '../../api/types'
import { ErrorState } from '../../components/ErrorState'
import { Placeholder } from '../../components/UI/Placeholder'
import { Section } from '../../components/UI/Section'
import { Skeleton } from '../../components/UI/Skeleton'
import { getCurrentMonth } from '../../lib/format'
import { getMachineTitle } from '../../lib/machine'
import { MeterForm } from './components/MeterForm'
import { MeterHistorySection } from './components/MeterHistorySection'
import { MeterReadingCard } from './components/MeterReadingCard'
import styles from './MetersPage.module.scss'

/** S4 — meters. Cost is not calculated here — the Google Sheet does that */
export const MetersPage = () => {
  const { machineId = '' } = useParams()
  const machineQuery = useMachineQuery(machineId)
  const readingsQuery = useMeterReadingsQuery(machineId)
  const [savedReading, setSavedReading] = useState<MeterReading>()

  const error = readingsQuery.error ?? machineQuery.error
  if (isApiError(error, 404)) {
    return <Placeholder fullScreen icon="🔍" title="Автомат не знайдено" />
  }

  if (error) {
    return (
      <ErrorState
        fullScreen
        error={error}
        onRetry={() => Promise.all([machineQuery.refetch(), readingsQuery.refetch()])}
      />
    )
  }

  const readings = readingsQuery.data
  const machine = machineQuery.data
  if (!readings || !machine) {
    return (
      <div className={styles.page}>
        <Section>
          <Skeleton rows={2} />
        </Section>
      </div>
    )
  }

  const currentMonth = getCurrentMonth()
  // Newest first: the first one for the current month is the entered one, the first older one is the previous
  const currentReading = savedReading ?? readings.find((reading) => reading.month === currentMonth)
  const previousReading = readings.find((reading) => reading.month < currentMonth)

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Лічильники</h1>
        <p className={styles.subtitle}>{getMachineTitle(machine)}</p>
      </header>

      {currentReading ? (
        <MeterReadingCard reading={currentReading} justSaved={Boolean(savedReading)} />
      ) : (
        <MeterForm machineId={machineId} previous={previousReading} onSaved={setSavedReading} />
      )}

      <MeterHistorySection readings={readings.filter((reading) => reading.month !== currentReading?.month)} />
    </div>
  )
}
