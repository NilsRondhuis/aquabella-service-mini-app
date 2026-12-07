import { emitEvent, mockTelegramEnv } from '@telegram-apps/sdk-react'

// Telegram Desktop palettes in Telegram format (snake_case) — to test both themes outside Telegram (follows the system theme)
const LIGHT_THEME = {
  accent_text_color: '#168acd',
  bg_color: '#ffffff',
  button_color: '#40a7e3',
  button_text_color: '#ffffff',
  destructive_text_color: '#d14e4e',
  header_bg_color: '#ffffff',
  hint_color: '#999999',
  link_color: '#168acd',
  secondary_bg_color: '#f1f1f1',
  section_bg_color: '#ffffff',
  section_header_text_color: '#168acd',
  section_separator_color: '#e7e7e7',
  subtitle_text_color: '#999999',
  text_color: '#000000',
  bottom_bar_bg_color: '#ffffff',
} as const

const DARK_THEME = {
  accent_text_color: '#6ab2f2',
  bg_color: '#17212b',
  button_color: '#5288c1',
  button_text_color: '#ffffff',
  destructive_text_color: '#ec3942',
  header_bg_color: '#17212b',
  hint_color: '#708499',
  link_color: '#6ab3f3',
  secondary_bg_color: '#232e3c',
  section_bg_color: '#17212b',
  section_header_text_color: '#6ab3f3',
  section_separator_color: '#111921',
  subtitle_text_color: '#708499',
  text_color: '#f5f5f5',
  bottom_bar_bg_color: '#17212b',
} as const

const NO_INSETS = { top: 0, bottom: 0, left: 0, right: 0 }

// The SDK requires a signature field that initData from the backend's `npm run init-data` lacks.
// Add it for the SDK only; the API gets the original string, otherwise the hash breaks
const withSignature = (initData: string) => {
  const params = new URLSearchParams(initData)
  if (!params.has('signature')) params.set('signature', 'dev')
  return params.toString()
}

/**
 * Dev only: mocks Telegram outside of it using initData from VITE_DEV_INIT_DATA.
 * Without the variable it does nothing, and the app shows "Open via the bot".
 * @returns initData for the Authorization header, or undefined if not mocked
 */
export const mockDevTelegramEnv = (): string | undefined => {
  const initData = import.meta.env.VITE_DEV_INIT_DATA
  // Not isTMA(): after a tab reload it sees params from sessionStorage and assumes Telegram.
  // Real Telegram always passes launch params in the hash
  if (!initData || window.location.hash.includes('tgWebAppData')) return

  const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches
  const themeParams = isDark ? DARK_THEME : LIGHT_THEME

  mockTelegramEnv({
    launchParams: {
      tgWebAppData: withSignature(initData),
      tgWebAppThemeParams: themeParams,
      tgWebAppVersion: '8.0',
      tgWebAppPlatform: 'tdesktop',
    },
    // Responses to requests that the Telegram client normally handles — otherwise mount() never resolves
    onEvent: (event, next) => {
      switch (event[0]) {
        case 'web_app_request_theme':
          return emitEvent('theme_changed', { theme_params: themeParams })
        case 'web_app_request_viewport':
          return emitEvent('viewport_changed', {
            height: window.innerHeight,
            width: window.innerWidth,
            is_expanded: true,
            is_state_stable: true,
          })
        case 'web_app_request_safe_area':
          return emitEvent('safe_area_changed', NO_INSETS)
        case 'web_app_request_content_safe_area':
          return emitEvent('content_safe_area_changed', NO_INSETS)
      }
      next()
    },
  })

  console.info('[dev] Telegram environment is mocked with VITE_DEV_INIT_DATA')
  return initData
}
