import type { MachineComponent } from '../../../../api/types'
import { Button } from '../../../../components/UI/Button'
import { Input } from '../../../../components/UI/Input'
import { Select } from '../../../../components/UI/Select'
import { COMPONENT_KIND_LABELS } from '../../../../constants/machine'
import { EMPTY_COMPONENT, TEXT_MAX_LENGTH, type ComponentValues } from '../../machineForm'
import type { ComponentsEditorProps } from './ComponentsEditor.types'
import styles from './ComponentsEditor.module.scss'

const KIND_OPTIONS = Object.entries(COMPONENT_KIND_LABELS).map(([value, label]) => ({ value, label }))

/** Динамічний список витратних матеріалів. Масив надсилається цілим */
export const ComponentsEditor = ({ components, errors, onChange }: ComponentsEditorProps) => {
  const update = (index: number, patch: Partial<ComponentValues>) =>
    onChange(components.map((component, i) => (i === index ? { ...component, ...patch } : component)))

  const remove = (index: number) => onChange(components.filter((_, i) => i !== index))

  return (
    <div className={styles.editor}>
      {components.map((component, index) => (
        // Рядки без id; видалення зсуває індекси, але стан полів живе в props, а не в DOM
        <fieldset key={index} className={styles.row}>
          <legend className={styles.legend}>Компонент {index + 1}</legend>
          <Select
            label="Тип"
            options={KIND_OPTIONS}
            value={component.kind}
            onChange={(event) => update(index, { kind: event.target.value as MachineComponent['kind'] })}
          />
          <Input
            label="Назва *"
            placeholder="напр. ВВ20РР 5 мкм"
            maxLength={TEXT_MAX_LENGTH}
            value={component.name}
            onChange={(event) => update(index, { name: event.target.value })}
            error={errors[`components.${index}.name`]}
          />
          <div className={styles.pair}>
            <Input
              label="Встановлено"
              type="date"
              value={component.installedAt}
              onChange={(event) => update(index, { installedAt: event.target.value })}
            />
            <Input
              label="Міняти кожні"
              inputMode="numeric"
              suffix="дн."
              placeholder="90"
              value={component.replaceEveryDays}
              onChange={(event) => update(index, { replaceEveryDays: event.target.value })}
              error={errors[`components.${index}.replaceEveryDays`]}
            />
          </div>
          {component.kind === 'membrane' && (
            <div className={styles.baseline}>
              <p className={styles.baselineTitle}>Показники мембрани</p>
              <div className={styles.pair}>
                <Input
                  label="Продуктивність"
                  inputMode="decimal"
                  suffix="л/хв"
                  placeholder="2,0"
                  autoComplete="off"
                  value={component.baselinePerformance}
                  onChange={(event) => update(index, { baselinePerformance: event.target.value })}
                  error={errors[`components.${index}.baselinePerformance`]}
                />
                <Input
                  label="TDS пермеату (після мембрани)"
                  inputMode="decimal"
                  suffix="ppm"
                  placeholder="8"
                  autoComplete="off"
                  value={component.baselineTds}
                  onChange={(event) => update(index, { baselineTds: event.target.value })}
                  error={errors[`components.${index}.baselineTds`]}
                />
              </div>
              <p className={styles.hint}>Після заміни мембрани у звіті ці показники оновляться автоматично</p>
            </div>
          )}
          <Button variant="destructive" onClick={() => remove(index)}>
            Видалити
          </Button>
        </fieldset>
      ))}

      <Button variant="secondary" stretched onClick={() => onChange([...components, EMPTY_COMPONENT])}>
        ➕ Додати компонент
      </Button>
    </div>
  )
}
