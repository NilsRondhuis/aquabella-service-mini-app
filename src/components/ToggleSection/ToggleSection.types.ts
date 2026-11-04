import type { ReactNode } from 'react'

export interface ToggleSectionProps {
  /** Назва блоку — вона ж підпис перемикача */
  title: string
  /** Підказка під назвою, напр. скільки вже вибрано */
  description?: string
  checked: boolean
  onChange: (checked: boolean) => void
  /** Під карткою — тільки коли блок увімкнено */
  footer?: ReactNode
  children: ReactNode
}
