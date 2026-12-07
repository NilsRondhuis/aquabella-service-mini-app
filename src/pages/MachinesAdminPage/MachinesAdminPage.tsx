import { useState } from 'react'
import { generatePath, useLocation, useNavigate } from 'react-router'
import { useMachinesInfiniteQuery } from '../../api/queries/machines'
import type { Machine } from '../../api/types'
import { ErrorState } from '../../components/ErrorState'
import { Button } from '../../components/UI/Button'
import { Input } from '../../components/UI/Input'
import { Notice } from '../../components/UI/Notice'
import { Placeholder } from '../../components/UI/Placeholder'
import { Section } from '../../components/UI/Section'
import { Skeleton } from '../../components/UI/Skeleton'
import { Spinner } from '../../components/UI/Spinner'
import { Switch } from '../../components/UI/Switch'
import { ROUTES } from '../../constants/routes'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { useDeleteMachine } from '../../hooks/useDeleteMachine'
import { useInfiniteScroll } from '../../hooks/useInfiniteScroll'
import { cn } from '../../lib/cn'
import { getNotice } from '../../lib/navigationState'
import { MachineRow } from './components/MachineRow'
import styles from './MachinesAdminPage.module.scss'

interface ActionResult {
  ok: boolean
  text: string
}

/** A1 — machines (admin): search, disabled ones, row actions */
export const MachinesAdminPage = () => {
  const navigate = useNavigate()
  const { state } = useLocation()
  const [search, setSearch] = useState('')
  const [includeInactive, setIncludeInactive] = useState(true)
  const [expandedId, setExpandedId] = useState<string>()
  const [result, setResult] = useState<ActionResult | undefined>(() => {
    const notice = getNotice(state)
    return notice ? { ok: true, text: notice } : undefined
  })
  const debouncedSearch = useDebouncedValue(search.trim())
  const { deleteMachine, isDeleting } = useDeleteMachine()

  const { data, error, isPending, isPlaceholderData, hasNextPage, isFetchingNextPage, fetchNextPage, refetch } =
    useMachinesInfiniteQuery({ search: debouncedSearch, includeInactive })

  const sentinelRef = useInfiniteScroll<HTMLDivElement>(() => {
    if (!isFetchingNextPage) fetchNextPage()
  }, hasNextPage)

  const machines = data?.pages.flatMap((page) => page.items) ?? []
  const total = data?.pages[0]?.total

  const handleDelete = async (machine: Machine) => {
    const deleted = await deleteMachine(machine)
    if (!deleted) return
    setResult(deleted)
    if (deleted.ok) setExpandedId(undefined)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const renderContent = () => {
    if (isPending) return <Skeleton rows={6} />
    if (error && !data) return <ErrorState compact error={error} onRetry={() => refetch()} />
    if (!machines.length) {
      return debouncedSearch ? (
        <Placeholder compact icon="🔍" title="Нічого не знайдено" description="Спробуйте номер або частину назви" />
      ) : (
        <Placeholder compact title="Автоматів ще немає" />
      )
    }

    return machines.map((machine) => (
      <MachineRow
        key={machine.id}
        machine={machine}
        isExpanded={expandedId === machine.id}
        isDeleting={isDeleting && expandedId === machine.id}
        onToggle={() => setExpandedId((current) => (current === machine.id ? undefined : machine.id))}
        onOpen={() => navigate(generatePath(ROUTES.MACHINE, { machineId: machine.id }))}
        onEdit={() => navigate(generatePath(ROUTES.ADMIN_MACHINE_EDIT, { machineId: machine.id }))}
        onDelete={() => handleDelete(machine)}
      />
    ))
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Автомати</h1>
        <Button onClick={() => navigate(ROUTES.ADMIN_MACHINE_NEW)}>➕ Додати</Button>
      </header>

      {result && <Notice variant={result.ok ? 'success' : 'error'}>{result.ok ? `✅ ${result.text}` : result.text}</Notice>}

      <div className={styles.filters}>
        <Input
          type="search"
          inputMode="search"
          enterKeyHint="search"
          placeholder="Номер або назва"
          aria-label="Пошук автомата"
          maxLength={100}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <Switch label="Показати вимкнені" checked={includeInactive} onChange={setIncludeInactive} />
      </div>

      <div className={cn(isPlaceholderData && styles.stale)}>
        <Section header={total !== undefined ? `Усього · ${total}` : undefined}>{renderContent()}</Section>
      </div>

      {hasNextPage && (
        <div ref={sentinelRef} className={styles.more}>
          {isFetchingNextPage && <Spinner />}
        </div>
      )}
    </div>
  )
}
