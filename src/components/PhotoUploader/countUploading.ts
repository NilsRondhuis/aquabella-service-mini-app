import type { PendingPhoto } from './PhotoUploader.types'

/** Кількість фото у черзі, які ще вантажаться (з помилкою — не рахуються) */
export const countUploading = (pending: PendingPhoto[]) => pending.filter((item) => !item.error).length
