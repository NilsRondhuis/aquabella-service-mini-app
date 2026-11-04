import type { ReactNode } from 'react'

export interface PlaceholderProps {
  icon?: ReactNode
  title: string
  description?: ReactNode
  action?: ReactNode
  /** На весь екран — для станів застосунку (авторизація, фатальні помилки) */
  fullScreen?: boolean
  /** Дрібніший — для порожнього стану всередині Section */
  compact?: boolean
}
