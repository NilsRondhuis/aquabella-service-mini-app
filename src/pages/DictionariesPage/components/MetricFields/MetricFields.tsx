import type { MetricType } from '../../../../api/types'
import { Input } from '../../../../components/UI/Input'
import { Select } from '../../../../components/UI/Select'
import { DICTIONARY_LIMITS, METRIC_TYPE_LABELS } from '../../../../constants/dictionaries'
import type { MetricFieldsProps } from './MetricFields.types'
import styles from './MetricFields.module.scss'

const TYPE_OPTIONS = Object.entries(METRIC_TYPE_LABELS).map(([value, label]) => ({ value, label }))

/** Поля показника — спільні для створення й редагування */
export const MetricFields = ({ values, errors, isCreate, onChange }: MetricFieldsProps) => (
  <>
    <Input
      label="Назва *"
      placeholder="напр. Тиск води на вході"
      maxLength={DICTIONARY_LIMITS.LABEL}
      value={values.label}
      onChange={(event) => onChange({ label: event.target.value })}
      error={errors.label}
    />
    {isCreate && (
      <Input
        label="Ключ *"
        placeholder="inletPressure"
        maxLength={DICTIONARY_LIMITS.KEY}
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        value={values.key}
        onChange={(event) => onChange({ key: event.target.value.trim() })}
        error={errors.key}
        hint="Латиницею, напр. inletPressure. Це назва колонки в таблиці звітів — після створення не змінюється"
      />
    )}
    <div className={styles.pair}>
      <Input
        label="Одиниця"
        placeholder="л/хв"
        maxLength={DICTIONARY_LIMITS.UNIT}
        value={values.unit}
        onChange={(event) => onChange({ unit: event.target.value })}
        error={errors.unit}
      />
      <Select
        label="Тип"
        options={TYPE_OPTIONS}
        value={values.type}
        onChange={(event) => onChange({ type: event.target.value as MetricType })}
      />
    </div>
    {values.type === 'number' && (
      <div className={styles.pair}>
        <Input
          label="Норма від"
          inputMode="decimal"
          autoComplete="off"
          suffix={values.unit.trim() || undefined}
          value={values.min}
          onChange={(event) => onChange({ min: event.target.value })}
          error={errors.min}
        />
        <Input
          label="Норма до"
          inputMode="decimal"
          autoComplete="off"
          suffix={values.unit.trim() || undefined}
          value={values.max}
          onChange={(event) => onChange({ max: event.target.value })}
          error={errors.max}
        />
      </div>
    )}
  </>
)
