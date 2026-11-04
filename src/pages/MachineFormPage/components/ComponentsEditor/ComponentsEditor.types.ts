import type { ComponentValues, FormErrors } from '../../machineForm'

export interface ComponentsEditorProps {
  components: ComponentValues[]
  errors: FormErrors
  onChange: (components: ComponentValues[]) => void
}
