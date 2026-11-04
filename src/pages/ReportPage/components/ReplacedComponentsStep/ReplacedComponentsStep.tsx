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
 * Крок «Які компоненти замінили»: бекенд поставить відміченим дату встановлення = дата звіту,
 * і відлік до наступної заміни почнеться заново. Немає компонентів — кроку немає
 */
export const ReplacedComponentsStep = ({
  components,
  value,
  enabled,
  metricsEnabled,
  onEnabledChange,
  onChange,
}: ReplacedComponentsStepProps) => {
  // Без id компонент не можна передати — у відповідях бекенду id є завжди
  const replaceable = components.filter((component) => component.id)
  if (!replaceable.length) return null

  // Бекенд запише показники цього звіту в baseline нової мембрани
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
