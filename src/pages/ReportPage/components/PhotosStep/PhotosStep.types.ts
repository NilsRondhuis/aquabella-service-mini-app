import type { Dispatch, SetStateAction } from 'react'
import type { Photo } from '../../../../api/types'

/** Фото, яке ще стискається, вантажиться або не завантажилось */
export interface PendingPhoto {
  localId: string
  /** object URL стисненого файла; немає, поки стискається */
  previewUrl?: string
  blob?: Blob
  /** 0–1 */
  progress: number
  error?: string
  controller?: AbortController
}

export interface PhotosStepProps {
  machineId: string
  photos: Photo[]
  pending: PendingPhoto[]
  setPending: Dispatch<SetStateAction<PendingPhoto[]>>
  /** Для 🟡/🔴 — підказка «додайте фото проблеми» */
  suggestPhotos: boolean
  /** Вимкнено — фото не йдуть у звіт (завантажені лишаються, якщо увімкнути знову) */
  enabled: boolean
  onEnabledChange: (enabled: boolean) => void
  onUploaded: (photo: Photo) => void
  onRemove: (photoId: string) => void
}
