import type { ReactNode } from 'react'

export interface DictionaryRowProps {
  title: string
  subtitle?: string
  isActive: boolean
  isExpanded: boolean
  onToggle: () => void
  /** Редактор — під рядком, коли розгорнуто */
  children: ReactNode
}
