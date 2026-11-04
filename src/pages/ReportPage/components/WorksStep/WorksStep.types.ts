import type { WorkType } from '../../../../api/types'
import type { ReportErrors, ReportFormValues } from '../../reportForm'

export interface WorksStepProps {
  workTypes: WorkType[]
  works: ReportFormValues['works']
  errors: ReportErrors
  onChange: (works: ReportFormValues['works']) => void
}
