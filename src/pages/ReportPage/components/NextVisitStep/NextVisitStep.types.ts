import type { MetricDefinition } from '../../../../api/types'
import type { ReportErrors, ReportFormValues } from '../../reportForm'

export interface NextVisitStepProps {
  value: ReportFormValues['nextVisit']
  metrics: MetricDefinition[]
  errors: ReportErrors
  watchMetricsEnabled: boolean
  onWatchMetricsEnabledChange: (enabled: boolean) => void
  onChange: (patch: Partial<ReportFormValues['nextVisit']>) => void
}
