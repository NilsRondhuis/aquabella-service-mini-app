import type { ReactNode } from 'react'

export interface DictionaryRowProps {
  title: string
  subtitle?: string
  isActive: boolean
  isExpanded: boolean
  onToggle: () => void
  /** Editor below the row, when expanded */
  children: ReactNode
}
