import { useState } from 'react'
import { Notice } from '../../components/UI/Notice'
import { Tabs } from '../../components/UI/Tabs'
import { useReplaceSearchParams } from '../../hooks/useReplaceSearchParams'
import { MetricsTab } from './components/MetricsTab'
import { WorkTypesTab } from './components/WorkTypesTab'
import type { DictionaryResult, DictionaryTab } from './DictionariesPage.types'
import styles from './DictionariesPage.module.scss'

const TABS: { value: DictionaryTab; label: string }[] = [
  { value: 'metrics', label: 'Важливі показники' },
  { value: 'works', label: 'Роботи' },
]

const parseTab = (value: string | null): DictionaryTab => (value === 'works' ? 'works' : 'metrics')

/**
 * A4 — dictionaries (admin): report metrics and work types for tasks and reports.
 * Keys are immutable — old reports reference them; metrics can only be disabled
 */
export const DictionariesPage = () => {
  // Tab in the URL — "Back" from other screens returns to it
  const [searchParams, setSearchParams] = useReplaceSearchParams()
  const tab = parseTab(searchParams.get('tab'))
  const [result, setResult] = useState<DictionaryResult>()

  const showResult = (next: DictionaryResult) => {
    setResult(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Довідники</h1>

      <Tabs
        label="Довідник"
        items={TABS}
        value={tab}
        onChange={(next) => {
          setResult(undefined)
          setSearchParams({ tab: next })
        }}
      />

      {result && <Notice variant={result.variant}>{result.text}</Notice>}

      {tab === 'metrics' ? <MetricsTab onResult={showResult} /> : <WorkTypesTab onResult={showResult} />}
    </div>
  )
}
