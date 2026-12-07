import type { Settings } from '../../../../api/types'

export interface SettingsFormProps {
  /** Saved values — compared against to detect changes */
  settings: Settings
}
