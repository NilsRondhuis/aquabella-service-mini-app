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
 * Ініціалізує SDK: тема й safe area як CSS-змінні, expand, кнопки.
 * @returns false — застосунок відкрито не в Telegram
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
      // Без viewport застосунок працює, лише без safe-area змінних
      console.error('Viewport mount failed', error)
    }
  }

  miniAppReady.ifAvailable()
  return true
}

/** Рядок initData без змін — для заголовка `Authorization: tma <initData>` */
export const getRawInitData = () => rawInitData

/** Dev поза Telegram: нативних кнопок і попапів немає — показуємо HTML-замінники */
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

/** Нативне підтвердження Telegram. true — користувач погодився */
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

/** Telegram перепитає перед закриттям застосунку (незбережені зміни) */
export const setClosingConfirmation = (enabled: boolean) =>
  enabled ? enableClosingConfirmation.ifAvailable() : disableClosingConfirmation.ifAvailable()
