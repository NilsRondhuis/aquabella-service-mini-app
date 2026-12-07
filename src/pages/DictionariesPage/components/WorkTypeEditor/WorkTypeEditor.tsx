import { useState, type FormEvent } from 'react'
import { getErrorText } from '../../../../api/ApiError'
import { useDeleteWorkTypeMutation, useUpdateWorkTypeMutation } from '../../../../api/queries/dictionaries'
import { Button } from '../../../../components/UI/Button'
import { Input } from '../../../../components/UI/Input'
import { DICTIONARY_LIMITS } from '../../../../constants/dictionaries'
import { confirmPopup, haptic } from '../../../../lib/telegram'
import { validateLabel } from '../../dictionaryForm'
import { RowActions } from '../RowActions'
import type { WorkTypeEditorProps } from './WorkTypeEditor.types'

/** Edit a work type: label, order, disable, delete. key is immutable */
export const WorkTypeEditor = ({
  workType,
  otherLabels,
  isFirst,
  isLast,
  isMoving,
  onMove,
  onResult,
}: WorkTypeEditorProps) => {
  const [label, setLabel] = useState(workType.label)
  const [error, setError] = useState<string>()
  const update = useUpdateWorkTypeMutation()
  const remove = useDeleteWorkTypeMutation()
  const isActive = workType.isActive !== false
  const isBusy = update.isPending || remove.isPending || isMoving
  const isChanged = label.trim() !== workType.label

  const report = (result: Parameters<typeof onResult>[0]) => {
    if (result.variant === 'error') haptic.error()
    else haptic.success()
    onResult(result)
  }

  const save = async (event: FormEvent) => {
    event.preventDefault()
    const labelError = validateLabel(label, otherLabels)
    if (labelError) return setError(labelError)
    if (!isChanged) return

    try {
      await update.mutateAsync({ id: workType.id, body: { label: label.trim() } })
      report({ variant: 'success', text: `✅ Назву змінено: «${label.trim()}»` })
    } catch (saveError) {
      report({ variant: 'error', text: getErrorText(saveError) })
    }
  }

  const toggleActive = async () => {
    try {
      await update.mutateAsync({ id: workType.id, body: { isActive: !isActive } })
      report({
        variant: 'success',
        text: isActive
          ? `⏸ «${workType.label}» вимкнено — у нових задачах і звітах її не буде`
          : `▶️ «${workType.label}» знову доступна`,
      })
    } catch (toggleError) {
      report({ variant: 'error', text: getErrorText(toggleError) })
    }
  }

  const deleteWorkType = async () => {
    const confirmed = await confirmPopup({
      title: 'Видалити роботу?',
      message: `«${workType.label}». Якщо вона вже є в задачах чи звітах, її буде лише вимкнено`,
      confirmText: 'Видалити',
      destructive: true,
    })
    if (!confirmed) return

    try {
      const { deleted } = await remove.mutateAsync(workType.id)
      // The backend does not delete a used work type, it disables it — history keeps the label
      report(
        deleted
          ? { variant: 'success', text: `🗑 «${workType.label}» видалено` }
          : { variant: 'warning', text: `Робота «${workType.label}» є в історії — її вимкнено` },
      )
    } catch (deleteError) {
      report({ variant: 'error', text: getErrorText(deleteError) })
    }
  }

  return (
    <>
      <form onSubmit={save}>
        <Input
          label="Назва"
          maxLength={DICTIONARY_LIMITS.LABEL}
          enterKeyHint="done"
          value={label}
          onChange={(event) => {
            setLabel(event.target.value)
            setError(undefined)
          }}
          error={error}
        />
      </form>
      {isChanged && (
        <Button loading={update.isPending} disabled={isBusy} onClick={save}>
          Зберегти назву
        </Button>
      )}
      <RowActions
        isFirst={isFirst}
        isLast={isLast}
        isActive={isActive}
        isBusy={isBusy}
        onMove={onMove}
        onToggleActive={toggleActive}
        onDelete={deleteWorkType}
      />
    </>
  )
}
