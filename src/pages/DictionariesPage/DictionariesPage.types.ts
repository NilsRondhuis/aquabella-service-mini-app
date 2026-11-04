import type { NoticeVariant } from '../../components/UI/Notice/Notice.types'

/** Результат дії над записом — показуємо зверху сторінки */
export interface DictionaryResult {
  variant: NoticeVariant
  text: string
}

export type DictionaryTab = 'metrics' | 'works'
