import type { Settings } from '../../../../api/types'

export interface SettingsFormProps {
  /** Збережені значення — з ними порівнюємо, що змінилось */
  settings: Settings
}
