import type { PhotoUploaderProps } from '../../../../components/PhotoUploader/PhotoUploader.types'

export interface PhotosStepProps extends Omit<PhotoUploaderProps, 'limit'> {
  /** Для 🟡/🔴 — підказка «додайте фото проблеми» */
  suggestPhotos: boolean
  /** Вимкнено — фото не йдуть у звіт (завантажені лишаються, якщо увімкнути знову) */
  enabled: boolean
  onEnabledChange: (enabled: boolean) => void
}
