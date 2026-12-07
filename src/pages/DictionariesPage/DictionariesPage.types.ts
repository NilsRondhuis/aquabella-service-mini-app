import type { NoticeVariant } from '../../components/UI/Notice/Notice.types'

/** Result of an action on an entry — shown at the top of the page */
export interface DictionaryResult {
  variant: NoticeVariant
  text: string
}

export type DictionaryTab = 'metrics' | 'works'
