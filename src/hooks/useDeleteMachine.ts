import { getErrorText } from '../api/ApiError'
import { useDeleteMachineMutation } from '../api/queries/machines'
import type { Machine } from '../api/types'
import { confirmPopup, haptic } from '../lib/telegram'

type DeleteResult = { ok: true; text: string } | { ok: false; text: string } | null

/**
 * "Delete machine" from A1 and A2 (spec §6): confirm → DELETE.
 * @returns null if the user changed their mind; otherwise the message text
 */
export const useDeleteMachine = () => {
  const mutation = useDeleteMachineMutation()

  const deleteMachine = async ({ id, number }: Pick<Machine, 'id' | 'number'>): Promise<DeleteResult> => {
    const confirmed = await confirmPopup({
      title: `Видалити автомат №${number}?`,
      message: 'Відкриті задачі буде скасовано, історія лишиться. Якщо автомат може повернутися — краще вимкніть його',
      confirmText: 'Видалити',
      destructive: true,
    })
    if (!confirmed) return null

    try {
      const { cancelledTasks } = await mutation.mutateAsync(id)
      haptic.success()
      const cancelled = cancelledTasks > 0 ? `. Скасовано задач: ${cancelledTasks}` : ''
      return { ok: true, text: `Автомат №${number} видалено${cancelled}` }
    } catch (error) {
      haptic.error()
      return { ok: false, text: getErrorText(error) }
    }
  }

  return { deleteMachine, isDeleting: mutation.isPending }
}
