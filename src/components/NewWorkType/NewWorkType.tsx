import { useState, type FormEvent } from 'react'
import { getErrorText } from '../../api/ApiError'
import { useCreateWorkTypeMutation } from '../../api/queries/dictionaries'
import { Button } from '../../components/UI/Button'
import { Input } from '../../components/UI/Input'
import { DICTIONARY_LIMITS } from '../../constants/dictionaries'
import { createWithGeneratedKey } from '../../lib/dictionaryKey'
import { haptic } from '../../lib/telegram'
import type { NewWorkTypeProps } from './NewWorkType.types'
import styles from './NewWorkType.module.scss'

/** Add a work type to the dictionary right from the task form. The key is generated from the label */
export const NewWorkType = ({ workTypes, onCreated }: NewWorkTypeProps) => {
  const [isOpen, setIsOpen] = useState(false)
  const [label, setLabel] = useState('')
  const [error, setError] = useState<string>()
  const mutation = useCreateWorkTypeMutation()

  const close = () => {
    setIsOpen(false)
    setLabel('')
    setError(undefined)
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    const trimmed = label.trim()
    if (!trimmed) return setError('Вкажіть назву роботи')

    const duplicate = workTypes.find((workType) => workType.label.toLowerCase() === trimmed.toLowerCase())
    if (duplicate) return setError('Така робота вже є')

    const order = Math.max(0, ...workTypes.map((workType) => workType.order)) + 1

    try {
      const workType = await createWithGeneratedKey(trimmed, (key) =>
        mutation.mutateAsync({ key, label: trimmed, order }),
      )
      if (!workType) {
        haptic.error()
        return setError('Не вдалося підібрати ключ — змініть назву')
      }
      haptic.success()
      onCreated(workType)
      close()
    } catch (createError) {
      haptic.error()
      setError(getErrorText(createError))
    }
  }

  if (!isOpen) {
    return (
      <div className={styles.toggle}>
        <Button variant="secondary" stretched onClick={() => setIsOpen(true)}>
          ➕ Нова робота
        </Button>
      </div>
    )
  }

  return (
    <form className={styles.form} onSubmit={submit}>
      <Input
        label="Назва нової роботи"
        placeholder="напр. Чистка накопичувального бака"
        maxLength={DICTIONARY_LIMITS.LABEL}
        enterKeyHint="done"
        autoFocus
        value={label}
        onChange={(event) => {
          setLabel(event.target.value)
          setError(undefined)
        }}
        error={error}
        hint="Робота з'явиться в довіднику й буде доступна в нових задачах і звітах"
      />
      <div className={styles.buttons}>
        <Button variant="secondary" disabled={mutation.isPending} onClick={close}>
          Скасувати
        </Button>
        <Button type="submit" loading={mutation.isPending}>
          Додати
        </Button>
      </div>
    </form>
  )
}
