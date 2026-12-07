import { deleteCloudStorageItem, getCloudStorageItem, setCloudStorageItem } from '@telegram-apps/sdk-react'
import { isMockedTelegram } from './telegram'

// Form drafts: localStorage is the primary store (instant, same device),
// Telegram CloudStorage is a copy, so the draft survives a WebView reset or a different device.
// CloudStorage limits: key only [A-Za-z0-9_-] up to 128 chars, value up to 4096 chars

const CLOUD_VALUE_MAX_LENGTH = 4096
// The Telegram client may never respond — do not block the form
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

/** Returns the stored value or null */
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
    // Storage is full or disabled — the cloud copy remains
  }
  if (canUseCloud() && raw.length <= CLOUD_VALUE_MAX_LENGTH) {
    withTimeout(setCloudStorageItem(toCloudKey(key), raw)).catch(() => undefined)
  }
}

export const removeDraft = (key: string) => {
  try {
    localStorage.removeItem(key)
  } catch {
    // ignore
  }
  if (canUseCloud()) withTimeout(deleteCloudStorageItem(toCloudKey(key))).catch(() => undefined)
}
