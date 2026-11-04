import type { SimKey } from '../../../../constants/machine'
import type { FormErrors, SimValues } from '../../machineForm'

export interface SimCardFieldsProps {
  simKey: SimKey
  title: string
  value: SimValues
  errors: FormErrors
  onChange: (patch: Partial<SimValues>) => void
}
