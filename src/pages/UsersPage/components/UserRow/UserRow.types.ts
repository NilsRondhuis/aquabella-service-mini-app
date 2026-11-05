import type { User, UserStatus } from '../../../../api/types'

export interface UserRowProps {
  user: User
  /** Власний рядок адміна — без дій */
  isSelf: boolean
  /** Іде запит саме по цьому користувачу */
  isBusy: boolean
  /** Інший запит — кнопки неактивні */
  disabled: boolean
  onSetStatus: (status: Exclude<UserStatus, 'pending'>) => void
}
