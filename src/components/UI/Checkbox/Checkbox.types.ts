import type { ReactNode } from 'react'

export interface CheckboxProps {
  label: string
  /** Text under the label, e.g. the recommendation itself; line breaks are preserved */
  description?: ReactNode
  checked: boolean
  onChange: (checked: boolean) => void
}
