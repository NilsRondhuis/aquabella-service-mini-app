import type { Settings, SettingsUpdate } from '../../api/types'

interface SettingsField {
  key: keyof Settings
  label: string
  suffix: string
  min: number
  max: number
  hint: string
}

// A5 fields with SettingsUpdate bounds from openapi.yaml
export const SETTINGS_FIELDS = [
  {
    key: 'reminderDaysBefore',
    label: 'Нагадувати про ТО й заміну компонентів',
    suffix: 'дн.',
    min: 0,
    max: 30,
    hint: 'За скільки днів до дати адміну прийде нагадування в бот. 0 — у сам день',
  },
  {
    key: 'defaultDueDays',
    label: 'Дедлайн нової задачі',
    suffix: 'дн.',
    min: 1,
    max: 60,
    hint: 'Дедлайн за замовчуванням і кнопка «Через N дн.» у формі задачі',
  },
  {
    key: 'unclaimedTaskHours',
    label: 'Нагадати про невзяту задачу',
    suffix: 'год',
    min: 1,
    max: 72,
    hint: 'Якщо задачу в групі ніхто не взяв за стільки годин, адміну прийде нагадування',
  },
] as const satisfies readonly SettingsField[]

export type SettingsKey = (typeof SETTINGS_FIELDS)[number]['key']

/** Strings, as the admin types them */
export type SettingsFormValues = Record<SettingsKey, string>

export type SettingsErrors = Partial<Record<SettingsKey, string>>

export const fromSettings = (settings: Settings): SettingsFormValues => ({
  reminderDaysBefore: String(settings.reminderDaysBefore),
  defaultDueDays: String(settings.defaultDueDays),
  unclaimedTaskHours: String(settings.unclaimedTaskHours),
})

const parseInteger = (value: string) => (/^\d+$/.test(value.trim()) ? Number(value.trim()) : null)

export const validateSettingsForm = (values: SettingsFormValues): SettingsErrors => {
  const errors: SettingsErrors = {}
  for (const { key, min, max } of SETTINGS_FIELDS) {
    const value = parseInteger(values[key])
    if (value === null || value < min || value > max) errors[key] = `Ціле число від ${min} до ${max}`
  }
  return errors
}

/** PATCH with changed fields only. null — no changes. Call after successful validation */
export const toSettingsUpdate = (settings: Settings, values: SettingsFormValues): SettingsUpdate | null => {
  const body: SettingsUpdate = {}
  for (const { key } of SETTINGS_FIELDS) {
    const value = parseInteger(values[key])
    if (value !== null && value !== settings[key]) body[key] = value
  }
  return Object.keys(body).length ? body : null
}
