import type { ReactNode } from 'react'

export interface SectionProps {
  header?: ReactNode
  footer?: ReactNode
  /** Highlight with a border — the main thing on the screen */
  accent?: boolean
  children: ReactNode
}
