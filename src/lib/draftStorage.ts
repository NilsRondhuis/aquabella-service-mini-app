import { deleteCloudStorageItem, getCloudStorageItem, setCloudStorageItem } from '@telegram-apps/sdk-react'
import { isMockedTelegram } from './telegram'

// Чернетки форм: localStorage — основне сховище (миттєво, той самий пристрій),
// Telegram CloudStorage — копія, щоб чернетка пережила очищення WebView чи інший пристрій.
// Обмеження CloudStorage: ключ тільки [A-Za-z0-9_-] до 128 символів, значення до 4096 символів

const CLOUD_VALUE_MAX_LENGTH = 4096
// Клієнт Telegram може не відповісти — не тримаємо форму
const CLOUD_TIMEOUT_MS = 1500

const toCloudKey = (key: string) => key.replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 128)

const canUseCloud = () => !isMockedTelegram() && getCloudStorageItem.isAvailable()

const withTimeout = <T>(promise: Promise<T>) =>
  Promise.race([
    promise,
    new Promise<never>((_, reject) => setTimeout(() => reject(new Error('CloudStorage timeout')), CLOUD_TIMEOUT_MS)),
  ])

const readLocal = (key: string) => {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

/** Повертає збережене значення або null */
export const loadDraft = async <T>(key: string): Promise<T | null> => {
  let raw = readLocal(key)
  if (!raw && canUseCloud()) {
    try {
      raw = (await withTimeout(getCloudStorageItem(toCloudKey(key)))) || null
    } catch {
      raw = null
    }
  }
  if (!raw) return null

  try {
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}

export const saveDraft = (key: string, value: unknown) => {
  const raw = JSON.stringify(value)
  try {
    localStorage.setItem(key, raw)
  } catch {
    // Переповнене або вимкнене сховище — лишається хмарна копія
  }
  if (canUseCloud() && raw.length <= CLOUD_VALUE_MAX_LENGTH) {
    withTimeout(setCloudStorageItem(toCloudKey(key), raw)).catch(() => undefined)
  }
}

export const removeDraft = (key: string) => {
  try {
    localStorage.removeItem(key)
  } catch {
    // ігноруємо
  }
  if (canUseCloud()) withTimeout(deleteCloudStorageItem(toCloudKey(key))).catch(() => undefined)
}
