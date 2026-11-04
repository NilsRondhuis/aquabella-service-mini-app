import type { ReactNode } from 'react'

export interface AuthGateProps {
  /** false — застосунок відкрито не в Telegram (немає initData) */
  isTelegram: boolean
  children: ReactNode
}
