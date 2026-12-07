import { ChoiceGroup } from '../../../../components/UI/ChoiceGroup'
import { Input } from '../../../../components/UI/Input'
import { addDays, getToday, pluralDays } from '../../../../lib/format'
import type { DueDateFieldProps } from './DueDateField.types'
import styles from './DueDateField.module.scss'

/** Deadline: "Today" / "Tomorrow" / "In N days" presets + date picker. The task is valid until 23:59 Kyiv time */
export const DueDateField = ({ value, defaultDueDays, error, onChange }: DueDateFieldProps) => {
  const today = getToday()
  const presets = [
    { value: today, label: 'Сьогодні' },
    { value: addDays(today, 1), label: 'Завтра' },
    // If N is 0 or 1, the preset would duplicate an existing one
    ...(defaultDueDays && defaultDueDays > 1
      ? [{ value: addDays(today, defaultDueDays), label: `Через ${pluralDays(defaultDueDays)}` }]
      : []),
  ]
  const selectedPreset = presets.find((preset) => preset.value === value)?.value ?? null

  return (
    <div className={styles.field}>
      <ChoiceGroup label="Дедлайн *" options={presets} value={selectedPreset} onChange={onChange} />
      <Input
        label="або дата"
        type="date"
        min={today}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        error={error}
        hint="Задача дійсна до 23:59 за Києвом"
      />
    </div>
  )
}
