import { Section } from '../UI/Section'
import { Switch } from '../UI/Switch'
import type { ToggleSectionProps } from './ToggleSection.types'
import styles from './ToggleSection.module.scss'

/**
 * Необов'язковий блок форми: за замовчуванням згорнутий до перемикача,
 * увімкнули — поля з'являються в тій самій картці
 */
export const ToggleSection = ({ title, description, checked, onChange, footer, children }: ToggleSectionProps) => (
  <Section footer={checked ? footer : undefined}>
    <div className={styles.toggle}>
      <Switch label={title} description={description} checked={checked} onChange={onChange} />
    </div>
    {checked && children}
  </Section>
)
