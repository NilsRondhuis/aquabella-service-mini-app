const TIME_ZONE = 'Europe/Kyiv'

const MONTHS = [
  'січень',
  'лютий',
  'березень',
  'квітень',
  'травень',
  'червень',
  'липень',
  'серпень',
  'вересень',
  'жовтень',
  'листопад',
  'грудень',
]

const dateFormatter = new Intl.DateTimeFormat('uk-UA', {
  timeZone: TIME_ZONE,
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
})

const timeFormatter = new Intl.DateTimeFormat('uk-UA', {
  timeZone: TIME_ZONE,
  hour: '2-digit',
  minute: '2-digit',
})

// en-CA дає YYYY-MM-DD
const isoDateFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

const numberFormatter = new Intl.NumberFormat('uk-UA', { maximumFractionDigits: 3 })

/** ДД.ММ.РРРР за київським часом */
export const formatDate = (iso: string) => dateFormatter.format(new Date(iso))

/** ДД.ММ.РРРР, ГГ:ХХ за київським часом */
export const formatDateTime = (iso: string) => {
  const date = new Date(iso)
  return `${dateFormatter.format(date)}, ${timeFormatter.format(date)}`
}

/** '2026-10' → 'жовтень 2026' */
export const formatMonth = (month: string) => {
  const [year, monthNumber] = month.split('-')
  return `${MONTHS[Number(monthNumber) - 1]} ${year}`
}

/** '2026-10' → 'Жовтень 2026' — для заголовків */
export const formatMonthTitle = (month: string) => {
  const text = formatMonth(month)
  return text.charAt(0).toUpperCase() + text.slice(1)
}

/** Поточний місяць у Києві, 'YYYY-MM' */
export const getCurrentMonth = () => isoDateFormatter.format(new Date()).slice(0, 7)

/** Сьогодні в Києві, 'YYYY-MM-DD' */
export const getToday = () => isoDateFormatter.format(new Date())

/** ISO date-time → 'YYYY-MM-DD' за Києвом — для <input type="date">. Немає дати → '' */
export const toDateInput = (iso: string | null | undefined) => (iso ? isoDateFormatter.format(new Date(iso)) : '')

/** Число → рядок для поля вводу з комою: 52.4 → «52,4». Немає → '' */
export const toDecimalInput = (value: number | null | undefined) =>
  value === null || value === undefined ? '' : String(value).replace('.', ',')

/** Календарних днів від сьогодні (Київ) до дати: 0 — сьогодні, від'ємне — минула */
export const daysUntil = (iso: string) => {
  const target = isoDateFormatter.format(new Date(iso))
  return Math.round((Date.parse(target) - Date.parse(getToday())) / (24 * 60 * 60 * 1000))
}

/** 'YYYY-MM-DD' + N днів. Опівдні UTC — щоб перехід на літній час не зсунув дату */
export const addDays = (date: string, days: number) => {
  const result = new Date(`${date}T12:00:00Z`)
  result.setUTCDate(result.getUTCDate() + days)
  return result.toISOString().slice(0, 10)
}

/** 'YYYY-MM-DD' + N місяців; 31.01 + 1 → 28/29.02, а не 03.03 */
export const addMonths = (date: string, months: number) => {
  const [year, month, day] = date.split('-').map(Number)
  const target = new Date(Date.UTC(year, month - 1 + months, 1, 12))
  const lastDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate()
  target.setUTCDate(Math.min(day, lastDay))
  return target.toISOString().slice(0, 10)
}

/** 'YYYY-MM' ± N місяців */
export const shiftMonth = (month: string, months: number) => addMonths(`${month}-01`, months).slice(0, 7)

/** 'YYYY-MM-DD' → 'ДД.ММ.РРРР' без перетворення часових поясів */
export const formatIsoDate = (date: string) => date.split('-').reverse().join('.')

/** '380501112233' → '+380 50 111 22 33'. Інші формати — як є */
export const formatPhone = (phone: string) => {
  const match = phone.match(/^380(\d{2})(\d{3})(\d{2})(\d{2})$/)
  return match ? `+380 ${match.slice(1).join(' ')}` : phone
}

export const formatNumber = (value: number) => numberFormatter.format(value)

/** Невід'ємне число з поля вводу: приймає кому й крапку, ігнорує пробіли. Не число → null */
export const parseDecimal = (input: string): number | null => {
  const normalized = input.replace(/\s/g, '').replace(',', '.')
  if (!/^\d+(\.\d+)?$/.test(normalized)) return null
  return Number(normalized)
}

const DAY_MS = 24 * 60 * 60 * 1000

/** Повних днів від дати до сьогодні (для майбутньої дати — від'ємне) */
export const daysSince = (iso: string) => Math.floor((Date.now() - new Date(iso).getTime()) / DAY_MS)

/** 1 день, 2 дні, 5 днів */
export const pluralDays = (count: number) => {
  const abs = Math.abs(count) % 100
  const last = abs % 10
  if (abs > 10 && abs < 20) return `${count} днів`
  if (last === 1) return `${count} день`
  if (last >= 2 && last <= 4) return `${count} дні`
  return `${count} днів`
}
