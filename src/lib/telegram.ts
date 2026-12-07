import {
  bindMiniAppCssVars,
  bindThemeParamsCssVars,
  bindViewportCssVars,
  closeMiniApp,
  disableClosingConfirmation,
  enableClosingConfirmation,
  expandViewport,
  hapticFeedbackNotificationOccurred,
  init,
  isTMA,
  miniAppReady,
  mountBackButton,
  mountClosingBehavior,
  mountMainButton,
  mountMiniAppSync,
  mountThemeParamsSync,
  mountViewport,
  openPopup,
  retrieveRawInitData,
} from '@telegram-apps/sdk-react'

let rawInitData: string | undefined
let isMocked = false

/**
 * Initializes the SDK: theme and safe area as CSS variables, expand, buttons.
 * @returns false if the app was opened outside Telegram
 */
export const initTelegram = async (): Promise<boolean> => {
  let devInitData: string | undefined
  if (import.meta.env.DEV) {
    const { mockDevTelegramEnv } = await import('./devTelegramEnv')
    devInitData = mockDevTelegramEnv()
    isMocked = Boolean(devInitData)
  }

  if (!isTMA()) return false

  init()
  rawInitData = devInitData ?? retrieveRawInitData()

  mountThemeParamsSync.ifAvailable()
  mountMiniAppSync.ifAvailable()
  bindThemeParamsCssVars.ifAvailable()
  bindMiniAppCssVars.ifAvailable()
  mountBackButton.ifAvailable()
  mountMainButton.ifAvailable()
  mountClosingBehavior.ifAvailable()

  if (mountViewport.isAvailable()) {
    try {
      await mountViewport()
      bindViewportCssVars.ifAvailable()
      expandViewport.ifAvailable()
    } catch (error) {
      // The app works without viewport, just without the safe-area variables
      console.error('Viewport mount failed', error)
    }
  }

  miniAppReady.ifAvailable()
  return true
}

/** Raw initData string — for the `Authorization: tma <initData>` header */
export const getRawInitData = () => rawInitData

/** Dev outside Telegram: no native buttons or popups — show HTML substitutes */
export const isMockedTelegram = () => isMocked

export const haptic = {
  success: () => hapticFeedbackNotificationOccurred.ifAvailable('success'),
  error: () => hapticFeedbackNotificationOccurred.ifAvailable('error'),
  warning: () => hapticFeedbackNotificationOccurred.ifAvailable('warning'),
}

export const closeApp = () => closeMiniApp.ifAvailable()

interface ConfirmOptions {
  title?: string
  message: string
  confirmText?: string
  destructive?: boolean
}

const CONFIRM_ID = 'confirm'

/** Native Telegram confirmation. true — the user agreed */
export const confirmPopup = async ({ title, message, confirmText = 'Так', destructive }: ConfirmOptions) => {
  if (isMocked || !openPopup.isAvailable()) return window.confirm(title ? `${title}\n\n${message}` : message)

  const buttonId = await openPopup({
    title,
    message,
    buttons: [
      { id: CONFIRM_ID, type: destructive ? 'destructive' : 'default', text: confirmText },
      { type: 'cancel' },
    ],
  })
  return buttonId === CONFIRM_ID
}

/** Telegram asks again before closing the app (unsaved changes) */
export const setClosingConfirmation = (enabled: boolean) =>
  enabled ? enableClosingConfirmation.ifAvailable() : disableClosingConfirmation.ifAvailable()
