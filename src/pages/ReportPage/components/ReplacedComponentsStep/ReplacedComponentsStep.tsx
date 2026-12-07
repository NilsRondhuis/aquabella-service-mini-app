import { Checkbox } from '../../../../components/UI/Checkbox'
import { ToggleSection } from '../../../../components/ToggleSection'
import { COMPONENT_KIND_LABELS } from '../../../../constants/machine'
import { daysSince, pluralDays } from '../../../../lib/format'
import { getComponentReplacement } from '../../../../lib/machine'
import type { ReplacedComponentsStepProps } from './ReplacedComponentsStep.types'

const describe = (component: ReplacedComponentsStepProps['components'][number]) => {
  const replacement = getComponentReplacement(component)
  const parts = [
    COMPONENT_KIND_LABELS[component.kind],
    component.installedAt && `${pluralDays(daysSince(component.installedAt))} з заміни`,
    replacement?.text,
  ]
  return parts.filter(Boolean).join(' · ')
}

/**
 * "Which components were replaced" step: the backend sets the install date of the checked ones to the report date,
 * and the countdown to the next replacement restarts. No components — no step
 */
export const ReplacedComponentsStep = ({
  components,
  value,
  enabled,
  metricsEnabled,
  onEnabledChange,
  onChange,
}: ReplacedComponentsStepProps) => {
  // A component cannot be sent without an id — backend responses always include it
  const replaceable = components.filter((component) => component.id)
  if (!replaceable.length) return null

  // The backend stores this report's readings as the new membrane's baseline
  const isMembraneReplaced = replaceable.some(
    (component) => component.kind === 'membrane' && component.id && value.includes(component.id),
  )

  const membraneHint = metricsEnabled
    ? '💧 Продуктивність і TDS пермеату з цього звіту стануть показниками нової мембрани — виміряйте їх уже після заміни'
    : '💧 Увімкніть «Важливі показники» і виміряйте продуктивність і TDS пермеату після заміни — вони стануть показниками нової мембрани'

  return (
    <ToggleSection
      title="Які компоненти замінили"
      description={enabled ? undefined : 'Увімкніть, якщо щось міняли'}
      checked={enabled}
      onChange={onEnabledChange}
      footer={isMembraneReplaced ? membraneHint : 'Для відмічених відлік до наступної заміни почнеться з дати звіту'}
    >
      {replaceable.map((component) => {
        const id = component.id ?? ''
        return (
          <Checkbox
            key={id}
            label={`${component.name} — ${describe(component)}`}
            checked={value.includes(id)}
            onChange={(checked) => onChange(checked ? [...value, id] : value.filter((item) => item !== id))}
          />
        )
      })}
    </ToggleSection>
  )
}
