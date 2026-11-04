export interface ChoiceOption<T extends string> {
  value: T
  label: string
}

export interface ChoiceGroupProps<T extends string> {
  label: string
  options: ChoiceOption<T>[]
  /** null — нічого не вибрано */
  value: T | null
  onChange: (value: T) => void
  error?: string
}
