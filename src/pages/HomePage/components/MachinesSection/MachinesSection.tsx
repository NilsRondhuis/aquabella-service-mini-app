import { useState } from 'react'
import { generatePath, useNavigate } from 'react-router'
import { useMachinesInfiniteQuery } from '../../../../api/queries/machines'
import { ErrorState } from '../../../../components/ErrorState'
import { StatusDot } from '../../../../components/StatusDot'
import { Cell } from '../../../../components/UI/Cell'
import { Input } from '../../../../components/UI/Input'
import { Placeholder } from '../../../../components/UI/Placeholder'
import { Section } from '../../../../components/UI/Section'
import { Skeleton } from '../../../../components/UI/Skeleton'
import { Spinner } from '../../../../components/UI/Spinner'
import { ROUTES } from '../../../../constants/routes'
import { useDebouncedValue } from '../../../../hooks/useDebouncedValue'
import { useInfiniteScroll } from '../../../../hooks/useInfiniteScroll'
import { cn } from '../../../../lib/cn'
import { getMachineTitle } from '../../../../lib/machine'
import styles from './MachinesSection.module.scss'

/** S1 «Автомати» — пошук і нескінченна прокрутка */
export const MachinesSection = () => {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebouncedValue(search.trim())

  const { data, error, isPending, isPlaceholderData, hasNextPage, isFetchingNextPage, fetchNextPage, refetch } =
    useMachinesInfiniteQuery({ search: debouncedSearch })

  const sentinelRef = useInfiniteScroll<HTMLDivElement>(() => {
    if (!isFetchingNextPage) fetchNextPage()
  }, hasNextPage)

  const machines = data?.pages.flatMap((page) => page.items) ?? []
  const total = data?.pages[0]?.total

  const renderContent = () => {
    if (isPending) return <Skeleton rows={5} />
    if (error && !data) return <ErrorState compact error={error} onRetry={() => refetch()} />
    if (!machines.length) {
      return debouncedSearch ? (
        <Placeholder compact icon="🔍" title="Нічого не знайдено" description="Спробуйте номер або частину назви" />
      ) : (
        <Placeholder compact title="Автоматів ще немає" />
      )
    }

    return machines.map((machine) => (
      <Cell
        key={machine.id}
        before={<StatusDot status={machine.status} />}
        onClick={() => navigate(generatePath(ROUTES.MACHINE, { machineId: machine.id }))}
      >
        {getMachineTitle(machine)}
      </Cell>
    ))
  }

  return (
    <div className={styles.machines}>
      <div className={styles.search}>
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
      </div>

      <div className={cn(isPlaceholderData && styles.stale)}>
        <Section header={total ? `Автомати · ${total}` : 'Автомати'}>{renderContent()}</Section>
      </div>

      {hasNextPage && (
        <div ref={sentinelRef} className={styles.more}>
          {isFetchingNextPage && <Spinner />}
        </div>
      )}
    </div>
  )
}
