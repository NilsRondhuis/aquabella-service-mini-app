import type { MetricDefinition, MetricValue } from '../../../../api/types'
import type { ReportErrors, ReportFormValues } from '../../reportForm'

export interface MetricsStepProps {
  metrics: MetricDefinition[]
  values: ReportFormValues['metrics']
  /** machine.lastMetrics — previous values next to the fields */
  previous: MetricValue[]
  errors: ReportErrors
  /** Block enabled — otherwise metrics are not included in the report */
  enabled: boolean
  onEnabledChange: (enabled: boolean) => void
  onChange: (key: string, value: string | boolean) => void
}
