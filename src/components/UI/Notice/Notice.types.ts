import type { ReactNode } from 'react'

export type NoticeVariant = 'success' | 'warning' | 'error'

export interface NoticeProps {
  variant: NoticeVariant
  children: ReactNode
}
