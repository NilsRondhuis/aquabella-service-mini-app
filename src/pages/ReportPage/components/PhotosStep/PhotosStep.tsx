import { useQueryClient } from '@tanstack/react-query'
import { useState, type ChangeEvent } from 'react'
import { getErrorText, isApiError } from '../../../../api/ApiError'
import { uploadPhoto } from '../../../../api/photos'
import type { Photo } from '../../../../api/types'
import { ToggleSection } from '../../../../components/ToggleSection'
import { Notice } from '../../../../components/UI/Notice'
import { Spinner } from '../../../../components/UI/Spinner'
import { useAuthorizedImageUrl } from '../../../../hooks/useAuthorizedImageUrl'
import { compressImage } from '../../../../lib/image'
import { REPORT_LIMITS } from '../../reportForm'
import type { PendingPhoto, PhotosStepProps } from './PhotosStep.types'
import styles from './PhotosStep.module.scss'

const UPLOAD_ERRORS: Partial<Record<number, string>> = {
  400: 'Формат не підтримується',
  413: 'Фото завелике',
  503: 'Архів фото не налаштований — зверніться до розробника',
}

const getUploadErrorText = (error: unknown) =>
  (isApiError(error) && UPLOAD_ERRORS[error.status]) || getErrorText(error)

const isAbort = (error: unknown) => error instanceof DOMException && error.name === 'AbortError'

const createLocalId = () => `${Date.now()}-${Math.random().toString(36).slice(2)}`

const UploadedThumb = ({ photo, onRemove }: { photo: Photo; onRemove: () => void }) => {
  const { src, isError } = useAuthorizedImageUrl(photo.url)

  return (
    <div className={styles.thumb}>
      {src ? <img src={src} alt="" className={styles.image} /> : <div className={styles.overlay}>{isError ? '⚠️' : <Spinner size="s" />}</div>}
      <button type="button" className={styles.remove} aria-label="Видалити фото" onClick={onRemove}>
        ✕
      </button>
    </div>
  )
}

const PendingThumb = ({ item, onRemove, onRetry }: { item: PendingPhoto; onRemove: () => void; onRetry: () => void }) => (
  <div className={styles.thumb}>
    {item.previewUrl && <img src={item.previewUrl} alt="" className={styles.image} />}
    <div className={styles.overlay}>
      {item.error ? (
        <button type="button" className={styles.retry} onClick={item.blob ? onRetry : onRemove}>
          ⚠️ {item.error}
          <span className={styles.retryHint}>{item.blob ? 'Повторити' : 'Прибрати'}</span>
        </button>
      ) : (
        <>
          <Spinner size="s" />
          <span className={styles.progress}>{Math.round(item.progress * 100)}%</span>
        </>
      )}
    </div>
    <button type="button" className={styles.remove} aria-label="Скасувати фото" onClick={onRemove}>
      ✕
    </button>
  </div>
)

interface DescriptionOptions {
  enabled: boolean
  total: number
  suggestPhotos: boolean
}

const getDescription = ({ enabled, total, suggestPhotos }: DescriptionOptions) => {
  if (enabled) return `${total} / ${REPORT_LIMITS.PHOTOS}`
  // Для 🟡/🔴 нагадуємо про фото, навіть коли блок вимкнено
  return suggestPhotos ? '📷 Варто додати фото проблеми' : 'Увімкніть, щоб додати фото'
}

/** До 10 фото. Стискаємо до ~1600 px і вантажимо одразу після вибору */
export const PhotosStep = ({
  machineId,
  photos,
  pending,
  setPending,
  suggestPhotos,
  enabled,
  onEnabledChange,
  onUploaded,
  onRemove,
}: PhotosStepProps) => {
  const queryClient = useQueryClient()
  const [limitNotice, setLimitNotice] = useState<string>()
  const total = photos.length + pending.length
  const free = REPORT_LIMITS.PHOTOS - total

  const update = (localId: string, patch: Partial<PendingPhoto>) =>
    setPending((items) => items.map((item) => (item.localId === localId ? { ...item, ...patch } : item)))

  const upload = async (localId: string, blob: Blob, previewUrl: string) => {
    const controller = new AbortController()
    update(localId, { controller, error: undefined, progress: 0 })
    try {
      const photo = await uploadPhoto(blob, machineId, {
        signal: controller.signal,
        onProgress: (progress) => update(localId, { progress }),
      })
      // Прев'ю вже є локально — не тягнемо щойно завантажене фото з сервера
      queryClient.setQueryData(['photo', photo.url], previewUrl)
      setPending((items) => items.filter((item) => item.localId !== localId))
      onUploaded(photo)
    } catch (error) {
      if (!isAbort(error)) update(localId, { error: getUploadErrorText(error) })
    }
  }

  const processFile = async (localId: string, file: File) => {
    let blob: Blob
    try {
      blob = await compressImage(file)
    } catch {
      update(localId, { error: 'Не вдалося відкрити фото' })
      return
    }
    const previewUrl = URL.createObjectURL(blob)
    update(localId, { blob, previewUrl })
    await upload(localId, blob, previewUrl)
  }

  const handleFiles = (event: ChangeEvent<HTMLInputElement>) => {
    const files = [...(event.target.files ?? [])]
    // Той самий файл можна вибрати знову
    event.target.value = ''
    if (!files.length) return

    const accepted = files.slice(0, Math.max(0, free))
    setLimitNotice(
      files.length > accepted.length ? `Можна додати не більше ${REPORT_LIMITS.PHOTOS} фото` : undefined,
    )

    const items = accepted.map((file) => ({ file, localId: createLocalId() }))
    setPending((current) => [...current, ...items.map(({ localId }) => ({ localId, progress: 0 }))])
    items.forEach(({ file, localId }) => processFile(localId, file))
  }

  const removePending = (item: PendingPhoto) => {
    item.controller?.abort()
    setPending((items) => items.filter(({ localId }) => localId !== item.localId))
  }

  return (
    <ToggleSection
      title="Фото"
      description={getDescription({ enabled, total, suggestPhotos })}
      checked={enabled}
      onChange={onEnabledChange}
    >
      <div className={styles.content}>
        {suggestPhotos && !total && <Notice variant="warning">📷 Додайте фото проблеми</Notice>}
        {limitNotice && <Notice variant="warning">{limitNotice}</Notice>}

        <div className={styles.grid}>
          {photos.map((photo) => (
            <UploadedThumb key={photo.id} photo={photo} onRemove={() => onRemove(photo.id)} />
          ))}
          {pending.map((item) => (
            <PendingThumb
              key={item.localId}
              item={item}
              onRemove={() => removePending(item)}
              onRetry={() => item.blob && item.previewUrl && upload(item.localId, item.blob, item.previewUrl)}
            />
          ))}
          {free > 0 && (
            // Без capture: телефон сам запропонує камеру або галерею
            <label className={styles.add}>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/*"
                multiple
                className={styles.input}
                onChange={handleFiles}
              />
              <span className={styles.addIcon}>📷</span>
              <span>Додати</span>
            </label>
          )}
        </div>
      </div>
    </ToggleSection>
  )
}
