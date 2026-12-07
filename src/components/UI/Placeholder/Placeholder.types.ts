import type { ReactNode } from 'react'

export interface PlaceholderProps {
  icon?: ReactNode
  title: string
  description?: ReactNode
  action?: ReactNode
  /** Full screen — for app states (auth, fatal errors) */
  fullScreen?: boolean
  /** Smaller — for an empty state inside a Section */
  compact?: boolean
}
