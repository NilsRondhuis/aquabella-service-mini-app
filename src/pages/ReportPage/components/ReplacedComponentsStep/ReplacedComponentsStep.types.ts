import type { MachineComponent } from '../../../../api/types'

export interface ReplacedComponentsStepProps {
  components: MachineComponent[]
  /** id відмічених компонентів */
  value: string[]
  enabled: boolean
  /** Чи увімкнено показники — від цього залежить підказка про заміну мембрани */
  metricsEnabled: boolean
  onEnabledChange: (enabled: boolean) => void
  onChange: (ids: string[]) => void
}
