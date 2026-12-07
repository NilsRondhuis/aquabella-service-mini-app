import { isApiError } from '../api/ApiError'

// Dictionary key (work type, metric) from a Ukrainian label: "Заміна фільтрів" → "zaminaFiltriv".
// The key ends up in reports and Google Sheets column headers; the backend requires /^[a-z][a-zA-Z0-9]{1,39}$/

const KEY_MAX_LENGTH = 40
const FALLBACK_PREFIX = 'item'

// Ukrainian transliteration (2010 Cabinet of Ministers standard, simplified — no positional rules for є/ї/й/ю/я)
const TRANSLIT: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'h', ґ: 'g', д: 'd', е: 'e', є: 'ie', ж: 'zh', з: 'z', и: 'y', і: 'i',
  ї: 'i', й: 'i', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u',
  ф: 'f', х: 'kh', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'shch', ь: '', ю: 'iu', я: 'ia', "'": '', '’': '',
  // Russian letters occur in filter and part names
  ё: 'io', ы: 'y', э: 'e', ъ: '',
}

const capitalize = (word: string) => word.charAt(0).toUpperCase() + word.slice(1)

export const toDictionaryKey = (label: string) => {
  const latin = [...label.toLowerCase()].map((char) => TRANSLIT[char] ?? char).join('')
  const words = latin.split(/[^a-z0-9]+/).filter(Boolean)
  let key = words.map((word, index) => (index ? capitalize(word) : word)).join('')

  // Must start with a letter and be at least 2 characters: "5 мкм" → "item5Mkm"
  if (!/^[a-z]/.test(key) || key.length < 2) key = FALLBACK_PREFIX + capitalize(key)
  return key.slice(0, KEY_MAX_LENGTH)
}

/** Numbered key variant for a retry after 409: zaminaFiltriv2 */
export const withKeySuffix = (key: string, suffix: number) =>
  key.slice(0, KEY_MAX_LENGTH - String(suffix).length) + suffix

// The key may be taken by a disabled entry that is not in the active dictionary
const MAX_KEY_ATTEMPTS = 5

/**
 * Creates a dictionary entry with a key derived from the label; on 409 tries zaminaFiltriv2, …3.
 * null — no free key found. Other errors are rethrown
 */
export const createWithGeneratedKey = async <T>(label: string, create: (key: string) => Promise<T>) => {
  const baseKey = toDictionaryKey(label)

  for (let attempt = 1; attempt <= MAX_KEY_ATTEMPTS; attempt++) {
    try {
      return await create(attempt === 1 ? baseKey : withKeySuffix(baseKey, attempt))
    } catch (error) {
      if (!isApiError(error, 409)) throw error
    }
  }
  return null
}
