import type { InputHTMLAttributes, ReactNode } from 'react'

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string
  /** Одиниця праворуч у полі: «кВт·год», «м³» */
  suffix?: string
  hint?: ReactNode
  /** Жовте попередження, не блокує (напр. значення поза нормою) */
  warning?: string
  error?: string
}
