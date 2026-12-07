import { useState } from 'react'
import { getErrorText } from '../../../../api/ApiError'
import { useUpdateWorkTypeMutation, useWorkTypesQuery } from '../../../../api/queries/dictionaries'
import { ErrorState } from '../../../../components/ErrorState'
import { NewWorkType } from '../../../../components/NewWorkType'
import { Placeholder } from '../../../../components/UI/Placeholder'
import { Section } from '../../../../components/UI/Section'
import { Skeleton } from '../../../../components/UI/Skeleton'
import { getReorderPatches, sortByOrder } from '../../dictionaryForm'
import { DictionaryRow } from '../DictionaryRow'
import { WorkTypeEditor } from '../WorkTypeEditor'
import type { WorkTypesTabProps } from './WorkTypesTab.types'

const WORKS_FOOTER =
  'Видалити можна роботу, якої ще немає в задачах і звітах. Інакше її буде лише вимкнено — історія збереже назву'

/** Work types: task and report forms show them in this order */
export const WorkTypesTab = ({ onResult }: WorkTypesTabProps) => {
  const { data, error, isPending, refetch } = useWorkTypesQuery()
  const reorder = useUpdateWorkTypeMutation()
  const [expandedId, setExpandedId] = useState<string>()
  const [movingId, setMovingId] = useState<string>()

  if (isPending) return <Skeleton rows={5} />
  if (error) return <ErrorState compact error={error} onRetry={() => refetch()} />

  const workTypes = sortByOrder(data)

  const move = async (id: string, direction: -1 | 1) => {
    setMovingId(id)
    try {
      await Promise.all(
        getReorderPatches(workTypes, id, direction).map((patch) =>
          reorder.mutateAsync({ id: patch.id, body: { order: patch.order } }),
        ),
      )
    } catch (moveError) {
      onResult({ variant: 'error', text: getErrorText(moveError) })
    } finally {
      setMovingId(undefined)
    }
  }

  const handleResult: WorkTypesTabProps['onResult'] = (result) => {
    if (result.variant !== 'error') setExpandedId(undefined)
    onResult(result)
  }

  return (
    <Section footer={WORKS_FOOTER}>
      {workTypes.length ? (
        workTypes.map((workType, index) => (
          <DictionaryRow
            key={workType.id}
            title={workType.label}
            isActive={workType.isActive !== false}
            isExpanded={expandedId === workType.id}
            onToggle={() => setExpandedId((current) => (current === workType.id ? undefined : workType.id))}
          >
            <WorkTypeEditor
              workType={workType}
              otherLabels={workTypes.filter((other) => other.id !== workType.id).map((other) => other.label)}
              isFirst={index === 0}
              isLast={index === workTypes.length - 1}
              isMoving={movingId === workType.id}
              onMove={(direction) => move(workType.id, direction)}
              onResult={handleResult}
            />
          </DictionaryRow>
        ))
      ) : (
        <Placeholder compact icon="📭" title="Робіт ще немає" />
      )}
      <NewWorkType
        workTypes={workTypes}
        onCreated={(workType) => onResult({ variant: 'success', text: `✅ Додано роботу «${workType.label}»` })}
      />
    </Section>
  )
}
