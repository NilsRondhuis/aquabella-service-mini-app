import type { PendingPhoto } from './PhotoUploader.types'

/** Number of photos in the queue still uploading (failed ones are not counted) */
export const countUploading = (pending: PendingPhoto[]) => pending.filter((item) => !item.error).length
