import type { MachineComponent, MachineCreate, MachineDetails, MachineStatus, MachineUpdate } from '../../api/types'
import { SIM_KEYS } from '../../constants/machine'
import { parseDecimal, toDateInput, toDecimalInput } from '../../lib/format'

// A2 form field state — strings, as the user types them.
// Converted to a request by toCreateBody (POST) and toUpdateBody (PATCH with changed fields only)

export interface ComponentValues {
  /** Present for existing components — without it the backend treats the component as new and loses its replacement history */
  id?: string
  kind: MachineComponent['kind']
  name: string
  installedAt: string
  replaceEveryDays: string
  /** New-membrane readings — only for kind: membrane (the backend returns 400 for others) */
  baselinePerformance: string
  baselineTds: string
}

/** Site SIM card: number and top-up dates ('YYYY-MM-DD') */
export interface SimValues {
  phone: string
  toppedUpAt: string
  nextTopUpAt: string
}

export interface MachineFormValues {
  number: string
  name: string
  gsm: SimValues
  payPass: SimValues
  launchedAt: string
  config: string
  components: ComponentValues[]
  selfService: boolean
  servicePeriodDays: string
  rent: string
  waterTariff: string
  electricityTariff: string
  financeNote: string
  /** Meter readings at installation — create only */
  initialElectricity: string
  initialWater: string
  /** Edit only */
  status: MachineStatus
  statusNote: string
  nextServiceAt: string
  isActive: boolean
}

/** String fields — for plain Input / Textarea */
export type TextField = {
  [K in keyof MachineFormValues]: MachineFormValues[K] extends string ? K : never
}[keyof MachineFormValues]

/** Key — field name or `components.<i>.<field>` */
export type FormErrors = Partial<Record<string, string>>

const EMPTY_SIM: SimValues = { phone: '', toppedUpAt: '', nextTopUpAt: '' }

export const EMPTY_FORM: MachineFormValues = {
  number: '',
  name: '',
  gsm: EMPTY_SIM,
  payPass: EMPTY_SIM,
  launchedAt: '',
  config: '',
  components: [],
  selfService: false,
  servicePeriodDays: '',
  rent: '',
  waterTariff: '',
  electricityTariff: '',
  financeNote: '',
  initialElectricity: '',
  initialWater: '',
  status: null,
  statusNote: '',
  nextServiceAt: '',
  isActive: true,
}

export const EMPTY_COMPONENT: ComponentValues = {
  kind: 'filter',
  name: '',
  installedAt: '',
  replaceEveryDays: '',
  baselinePerformance: '',
  baselineTds: '',
}

// Limits match the backend Joi schema (shemas/machine.ts)
export const TEXT_MAX_LENGTH = 200
export const SERVICE_PERIOD_DAYS = { min: 1, max: 1095 }

const parseInteger = (input: string) => (/^\d+$/.test(input.trim()) ? Number(input.trim()) : null)

// The backend normalizes any UA format; here we only reject obviously incomplete numbers
const isValidPhone = (phone: string) => /^(380\d{9}|0\d{9})$/.test(phone.replace(/\D/g, ''))

export const validateMachineForm = (values: MachineFormValues): FormErrors => {
  const errors: FormErrors = {}

  const number = parseInteger(values.number)
  if (!values.number.trim()) errors.number = 'Вкажіть номер'
  else if (number === null || number < 1) errors.number = 'Ціле число від 1'

  if (!values.name.trim()) errors.name = 'Вкажіть назву'
  for (const field of ['name', 'config', 'financeNote', 'statusNote'] as const) {
    if (values[field].trim().length > TEXT_MAX_LENGTH) errors[field] = `До ${TEXT_MAX_LENGTH} символів`
  }

  for (const key of SIM_KEYS) {
    const { phone, toppedUpAt, nextTopUpAt } = values[key]
    if (phone.trim() && !isValidPhone(phone)) errors[`${key}.phone`] = 'Формат: 050 111 22 33'
    // ISO dates compare as strings
    if (toppedUpAt && nextTopUpAt && nextTopUpAt < toppedUpAt) {
      errors[`${key}.nextTopUpAt`] = 'Не раніше дати поповнення'
    }
  }

  if (!values.selfService && values.servicePeriodDays.trim()) {
    const days = parseInteger(values.servicePeriodDays)
    if (days === null || days < SERVICE_PERIOD_DAYS.min || days > SERVICE_PERIOD_DAYS.max) {
      errors.servicePeriodDays = `Від ${SERVICE_PERIOD_DAYS.min} до ${SERVICE_PERIOD_DAYS.max} днів`
    }
  }

  for (const field of ['rent', 'waterTariff', 'electricityTariff'] as const) {
    if (values[field].trim() && parseDecimal(values[field]) === null) errors[field] = 'Введіть число, напр. 52,4'
  }

  // Both readings or neither (spec §6, A2)
  const meters = [
    ['initialElectricity', values.initialElectricity],
    ['initialWater', values.initialWater],
  ] as const
  const filledMeters = meters.filter(([, value]) => value.trim())
  for (const [field, value] of meters) {
    if (value.trim() && parseDecimal(value) === null) errors[field] = 'Введіть число, напр. 15230 або 842,5'
    else if (!value.trim() && filledMeters.length) errors[field] = 'Вкажіть обидва показання або жодного'
  }

  values.components.forEach((component, index) => {
    if (!component.name.trim()) errors[`components.${index}.name`] = 'Вкажіть назву'
    else if (component.name.trim().length > TEXT_MAX_LENGTH) {
      errors[`components.${index}.name`] = `До ${TEXT_MAX_LENGTH} символів`
    }
    if (component.replaceEveryDays.trim()) {
      const days = parseInteger(component.replaceEveryDays)
      if (days === null || days < 1) errors[`components.${index}.replaceEveryDays`] = 'Ціле число днів'
    }
    if (component.kind !== 'membrane') return
    for (const field of ['baselinePerformance', 'baselineTds'] as const) {
      if (component[field].trim() && parseDecimal(component[field]) === null) {
        errors[`components.${index}.${field}`] = 'Введіть число, напр. 2,0'
      }
    }
  })

  return errors
}

const optionalText = (value: string) => value.trim() || undefined
const optionalNumber = (value: string) => (value.trim() ? (parseDecimal(value) ?? undefined) : undefined)

/** A SIM with no filled fields is not sent */
const toSimInput = ({ phone, toppedUpAt, nextTopUpAt }: SimValues) =>
  phone.trim() || toppedUpAt || nextTopUpAt
    ? {
        ...(phone.trim() && { phone: phone.trim() }),
        ...(toppedUpAt && { toppedUpAt }),
        ...(nextTopUpAt && { nextTopUpAt }),
      }
    : undefined

const nullableNumber = (value: string) => (value.trim() ? (parseDecimal(value) ?? null) : null)

/**
 * Component in the request. baseline is for membranes only: on create an empty one is omitted,
 * on PATCH (the whole array is sent) empty → null, so the admin can clear the readings
 */
const toComponentBody = (component: ComponentValues, { forPatch = false } = {}): MachineComponent => {
  const performance = nullableNumber(component.baselinePerformance)
  const tds = nullableNumber(component.baselineTds)
  const hasBaseline = performance !== null || tds !== null

  return {
    ...(forPatch && component.id && { id: component.id }),
    kind: component.kind,
    name: component.name.trim(),
    installedAt: component.installedAt || null,
    replaceEveryDays: component.replaceEveryDays.trim() ? Number(component.replaceEveryDays.trim()) : null,
    ...(component.kind === 'membrane' && (hasBaseline || forPatch) && { baseline: { performance, tds } }),
  }
}

/** POST /api/machines body. Empty fields are omitted. Call after successful validation */
export const toCreateBody = (values: MachineFormValues): MachineCreate => {
  const finance = {
    rent: optionalNumber(values.rent),
    waterTariff: optionalNumber(values.waterTariff),
    electricityTariff: optionalNumber(values.electricityTariff),
    note: optionalText(values.financeNote),
  }
  const hasFinance = Object.values(finance).some((value) => value !== undefined)

  return {
    number: Number(values.number.trim()),
    name: values.name.trim(),
    gsm: toSimInput(values.gsm),
    payPass: toSimInput(values.payPass),
    launchedAt: values.launchedAt || undefined,
    config: optionalText(values.config),
    components: values.components.length ? values.components.map((component) => toComponentBody(component)) : undefined,
    selfService: values.selfService,
    servicePeriodDays:
      !values.selfService && values.servicePeriodDays.trim() ? Number(values.servicePeriodDays.trim()) : undefined,
    finance: hasFinance ? finance : undefined,
    initialMeterReading:
      values.initialElectricity.trim() && values.initialWater.trim()
        ? { electricity: parseDecimal(values.initialElectricity) ?? 0, water: parseDecimal(values.initialWater) ?? 0 }
        : undefined,
  }
}

// ?? '' — the form must not crash on incomplete data, even if the contract says the field is required
const toSimValues = ({ phone, toppedUpAt, nextTopUpAt }: MachineDetails['gsm']): SimValues => ({
  phone: phone ?? '',
  toppedUpAt: toDateInput(toppedUpAt),
  nextTopUpAt: toDateInput(nextTopUpAt),
})

/** Form values from an existing machine — for editing */
export const fromMachine = (machine: MachineDetails): MachineFormValues => ({
  ...EMPTY_FORM,
  number: String(machine.number),
  name: machine.name ?? '',
  gsm: toSimValues(machine.gsm),
  payPass: toSimValues(machine.payPass),
  launchedAt: toDateInput(machine.launchedAt),
  config: machine.config ?? '',
  components: machine.components.map((component) => ({
    id: component.id,
    kind: component.kind,
    name: component.name ?? '',
    installedAt: toDateInput(component.installedAt),
    replaceEveryDays: component.replaceEveryDays ? String(component.replaceEveryDays) : '',
    baselinePerformance: toDecimalInput(component.baseline?.performance),
    baselineTds: toDecimalInput(component.baseline?.tds),
  })),
  selfService: machine.selfService,
  servicePeriodDays: machine.servicePeriodDays ? String(machine.servicePeriodDays) : '',
  rent: toDecimalInput(machine.finance?.rent),
  waterTariff: toDecimalInput(machine.finance?.waterTariff),
  electricityTariff: toDecimalInput(machine.finance?.electricityTariff),
  financeNote: machine.finance?.note ?? '',
  status: machine.status ?? null,
  statusNote: machine.statusNote ?? '',
  nextServiceAt: toDateInput(machine.nextServiceAt),
  isActive: machine.isActive,
})

/** Full "snapshot" in PATCH format: empty → null (dates, numbers) or '' (text) — that is how the backend clears a field */
const toPatchShape = (values: MachineFormValues) => ({
  number: Number(values.number.trim()),
  name: values.name.trim(),
  gsm: toSimPatch(values.gsm),
  payPass: toSimPatch(values.payPass),
  launchedAt: values.launchedAt || null,
  config: values.config.trim(),
  components: values.components.map((component) => toComponentBody(component, { forPatch: true })),
  selfService: values.selfService,
  servicePeriodDays:
    !values.selfService && values.servicePeriodDays.trim() ? Number(values.servicePeriodDays.trim()) : null,
  finance: {
    rent: nullableNumber(values.rent),
    waterTariff: nullableNumber(values.waterTariff),
    electricityTariff: nullableNumber(values.electricityTariff),
    note: values.financeNote.trim(),
  },
  status: values.status,
  statusNote: values.statusNote.trim(),
  nextServiceAt: values.nextServiceAt || null,
  isActive: values.isActive,
})

const toSimPatch = ({ phone, toppedUpAt, nextTopUpAt }: SimValues) => ({
  phone: phone.trim(),
  toppedUpAt: toppedUpAt || null,
  nextTopUpAt: nextTopUpAt || null,
})

// The backend updates nested objects partially — send only changed subfields.
// components — the whole array (spec §6, A2)
const PARTIAL_OBJECTS = ['gsm', 'payPass', 'finance'] as const

const isEqual = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

/** PATCH /api/machines/{id} body: changed fields only. null — no changes */
export const toUpdateBody = (initial: MachineFormValues, values: MachineFormValues): MachineUpdate | null => {
  const before = toPatchShape(initial)
  const after = toPatchShape(values)
  const body: Record<string, unknown> = {}

  for (const key of Object.keys(after) as Array<keyof typeof after>) {
    if (isEqual(before[key], after[key])) continue

    if ((PARTIAL_OBJECTS as readonly string[]).includes(key)) {
      const prev = before[key] as Record<string, unknown>
      const next = after[key] as Record<string, unknown>
      body[key] = Object.fromEntries(Object.entries(next).filter(([field, value]) => !isEqual(prev[field], value)))
    } else {
      body[key] = after[key]
    }
  }

  return Object.keys(body).length ? (body as MachineUpdate) : null
}
