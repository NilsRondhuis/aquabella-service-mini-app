import { Section } from '../UI/Section'
import { Switch } from '../UI/Switch'
import type { ToggleSectionProps } from './ToggleSection.types'
import styles from './ToggleSection.module.scss'

/**
 * Optional form block: collapsed to a switch by default;
 * once enabled, its fields appear in the same card
 */
export const ToggleSection = ({ title, description, checked, onChange, footer, children }: ToggleSectionProps) => (
  <Section footer={checked ? footer : undefined}>
    <div className={styles.toggle}>
      <Switch label={title} description={description} checked={checked} onChange={onChange} />
    </div>
    {checked && children}
  </Section>
)
