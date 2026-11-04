import { isApiError } from '../api/ApiError'

// Ключ довідника (роботи, показника) з української назви: «Заміна фільтрів» → «zaminaFiltriv».
// Ключ потрапляє у звіти й заголовки колонок Google-таблиці; бекенд вимагає /^[a-z][a-zA-Z0-9]{1,39}$/

const KEY_MAX_LENGTH = 40
const FALLBACK_PREFIX = 'item'

// Українська транслітерація (КМУ 2010, спрощено — без позиційних правил для є/ї/й/ю/я)
const TRANSLIT: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'h', ґ: 'g', д: 'd', е: 'e', є: 'ie', ж: 'zh', з: 'z', и: 'y', і: 'i',
  ї: 'i', й: 'i', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u',
  ф: 'f', х: 'kh', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'shch', ь: '', ю: 'iu', я: 'ia', "'": '', '’': '',
  // Російські літери трапляються в назвах фільтрів і деталей
  ё: 'io', ы: 'y', э: 'e', ъ: '',
}

const capitalize = (word: string) => word.charAt(0).toUpperCase() + word.slice(1)

export const toDictionaryKey = (label: string) => {
  const latin = [...label.toLowerCase()].map((char) => TRANSLIT[char] ?? char).join('')
  const words = latin.split(/[^a-z0-9]+/).filter(Boolean)
  let key = words.map((word, index) => (index ? capitalize(word) : word)).join('')

  // Має починатися з літери й мати щонайменше 2 символи: «5 мкм» → «item5Mkm»
  if (!/^[a-z]/.test(key) || key.length < 2) key = FALLBACK_PREFIX + capitalize(key)
  return key.slice(0, KEY_MAX_LENGTH)
}

/** Варіант ключа з номером для повторної спроби після 409: zaminaFiltriv2 */
export const withKeySuffix = (key: string, suffix: number) =>
  key.slice(0, KEY_MAX_LENGTH - String(suffix).length) + suffix

// Ключ міг бути зайнятий вимкненим записом, якого немає в активному довіднику
const MAX_KEY_ATTEMPTS = 5

/**
 * Створює запис довідника з ключем із назви; на 409 пробує zaminaFiltriv2, …3.
 * null — вільного ключа не знайшлося. Інші помилки прокидає далі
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
