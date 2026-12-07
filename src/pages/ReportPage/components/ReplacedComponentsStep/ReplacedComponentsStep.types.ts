import type { MachineComponent } from '../../../../api/types'

export interface ReplacedComponentsStepProps {
  components: MachineComponent[]
  /** ids of the checked components */
  value: string[]
  enabled: boolean
  /** Whether metrics are enabled — the membrane replacement hint depends on it */
  metricsEnabled: boolean
  onEnabledChange: (enabled: boolean) => void
  onChange: (ids: string[]) => void
}
