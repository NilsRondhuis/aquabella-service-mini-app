import type { Dispatch, SetStateAction } from 'react'
import type { Photo } from '../../api/types'

/** A photo that is still compressing, uploading, or failed to upload */
export interface PendingPhoto {
  localId: string
  /** Object URL of the compressed file; absent while compressing */
  previewUrl?: string
  blob?: Blob
  /** 0–1 */
  progress: number
  error?: string
  controller?: AbortController
}

export interface PhotoUploaderProps {
  /** Photos are attached to the machine even before the report or incident exists */
  machineId: string
  photos: Photo[]
  /** Queue state lives in the parent: it blocks submitting while anything is uploading */
  pending: PendingPhoto[]
  setPending: Dispatch<SetStateAction<PendingPhoto[]>>
  limit: number
  onUploaded: (photo: Photo) => void
  onRemove: (photoId: string) => void
}
