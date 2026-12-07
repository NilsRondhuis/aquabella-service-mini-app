import type { ReactNode } from 'react'

export interface AuthGateProps {
  /** false — the app was opened outside Telegram (no initData) */
  isTelegram: boolean
  children: ReactNode
}
