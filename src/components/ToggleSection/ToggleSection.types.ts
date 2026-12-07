import type { ReactNode } from 'react'

export interface ToggleSectionProps {
  /** Block title — also the switch label */
  title: string
  /** Hint under the title, e.g. how many are already selected */
  description?: string
  checked: boolean
  onChange: (checked: boolean) => void
  /** Below the card — only when the block is enabled */
  footer?: ReactNode
  children: ReactNode
}
