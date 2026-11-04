export interface TabItem<T extends string> {
  value: T
  label: string
  /** Лічильник поруч із назвою */
  count?: number
}

export interface TabsProps<T extends string> {
  items: TabItem<T>[]
  value: T
  onChange: (value: T) => void
  label: string
}
