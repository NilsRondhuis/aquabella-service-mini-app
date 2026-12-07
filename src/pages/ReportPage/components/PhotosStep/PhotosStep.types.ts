import type { PhotoUploaderProps } from '../../../../components/PhotoUploader/PhotoUploader.types'

export interface PhotosStepProps extends Omit<PhotoUploaderProps, 'limit'> {
  /** For 🟡/🔴 — hint "add photos of the problem" */
  suggestPhotos: boolean
  /** Off — photos are not included in the report (uploaded ones stay if it is turned back on) */
  enabled: boolean
  onEnabledChange: (enabled: boolean) => void
}
