import type { ReactNode } from 'react'

export interface CheckboxProps {
  label: string
  /** Текст під назвою — напр. зміст рекомендації; переноси рядків зберігаються */
  description?: ReactNode
  checked: boolean
  onChange: (checked: boolean) => void
}
