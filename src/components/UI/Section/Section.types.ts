import type { ReactNode } from 'react'

export interface SectionProps {
  header?: ReactNode
  footer?: ReactNode
  /** Виділити рамкою — головне на екрані */
  accent?: boolean
  children: ReactNode
}
