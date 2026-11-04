import type { ReactNode } from 'react'

export interface CellProps {
  before?: ReactNode
  after?: ReactNode
  subtitle?: ReactNode
  children: ReactNode
  onClick?: () => void
}
