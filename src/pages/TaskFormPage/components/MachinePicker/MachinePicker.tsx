import { useState } from 'react'
import { isApiError } from '../../../../api/ApiError'
import { useMachineQuery, useMachinesInfiniteQuery } from '../../../../api/queries/machines'
import { ErrorState } from '../../../../components/ErrorState'
import { StatusDot } from '../../../../components/StatusDot'
import { Button } from '../../../../components/UI/Button'
import { Cell } from '../../../../components/UI/Cell'
import { Input } from '../../../../components/UI/Input'
import { Placeholder } from '../../../../components/UI/Placeholder'
import { Skeleton } from '../../../../components/UI/Skeleton'
import { useDebouncedValue } from '../../../../hooks/useDebouncedValue'
import { getMachineTitle } from '../../../../lib/machine'
import type { MachinePickerProps } from './MachinePicker.types'
import styles from './MachinePicker.module.scss'

const SelectedMachine = ({ machineId, locked, onChange }: { machineId: string; locked: boolean; onChange: () => void }) => {
  const { data: machine, error, isPending, refetch } = useMachineQuery(machineId)

  if (isPending) return <Skeleton rows={1} />
  if (isApiError(error, 404)) return <Placeholder compact icon="🔍" title="Автомат не знайдено" />
  if (error) return <ErrorState compact error={error} onRetry={() => refetch()} />

  return (
    <Cell
      before={<StatusDot status={machine.status} />}
      after={
        !locked && (
          <Button variant="secondary" className={styles.change} onClick={onChange}>
            Змінити
          </Button>
        )
      }
    >
      {getMachineTitle(machine)}
    </Cell>
  )
}

/** Pick a machine by search. Show the first page of results — users refine the query for more */
export const MachinePicker = ({ selectedId, locked, error, onSelect }: MachinePickerProps) => {
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebouncedValue(search.trim())
  const machines = useMachinesInfiniteQuery({ search: debouncedSearch })
  const items = machines.data?.pages[0]?.items ?? []

  if (selectedId) {
    return <SelectedMachine machineId={selectedId} locked={locked} onChange={() => onSelect(null)} />
  }

  const renderResults = () => {
    if (machines.isPending) return <Skeleton rows={3} />
    if (machines.error) return <ErrorState compact error={machines.error} onRetry={() => machines.refetch()} />
    if (!items.length) return <Placeholder compact title="Нічого не знайдено" />

    return items.map((machine) => (
      <Cell
        key={machine.id}
        before={<StatusDot status={machine.status} />}
        onClick={() => onSelect(machine.id)}
      >
        {getMachineTitle(machine)}
      </Cell>
    ))
  }

  return (
    <>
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
          error={error}
        />
      </div>
      {renderResults()}
    </>
  )
}
