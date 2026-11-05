import type { Dispatch, SetStateAction } from 'react'
import type { Photo } from '../../api/types'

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

export interface PhotoUploaderProps {
  /** Фото прив'язується до автомата ще до звіту чи проблеми */
  machineId: string
  photos: Photo[]
  /** Стан черги — у батька: він блокує надсилання, поки щось вантажиться */
  pending: PendingPhoto[]
  setPending: Dispatch<SetStateAction<PendingPhoto[]>>
  limit: number
  onUploaded: (photo: Photo) => void
  onRemove: (photoId: string) => void
}
