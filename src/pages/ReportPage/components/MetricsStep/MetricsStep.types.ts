import type { MetricDefinition, MetricValue } from '../../../../api/types'
import type { ReportErrors, ReportFormValues } from '../../reportForm'

export interface MetricsStepProps {
  metrics: MetricDefinition[]
  values: ReportFormValues['metrics']
  /** machine.lastMetrics — попередні значення поруч із полями */
  previous: MetricValue[]
  errors: ReportErrors
  /** Блок увімкнено — інакше показники не йдуть у звіт */
  enabled: boolean
  onEnabledChange: (enabled: boolean) => void
  onChange: (key: string, value: string | boolean) => void
}
