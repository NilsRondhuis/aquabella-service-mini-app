import type { InputHTMLAttributes, ReactNode } from 'react'

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string
  /** Unit on the right side of the field: "kWh", "m³" */
  suffix?: string
  hint?: ReactNode
  /** Yellow warning, non-blocking (e.g. value out of range) */
  warning?: string
  error?: string
}
