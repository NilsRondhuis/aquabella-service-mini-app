import type { User, UserStatus } from '../../../../api/types'

export interface UserRowProps {
  user: User
  /** The admin's own row — no actions */
  isSelf: boolean
  /** A request for this very user is in progress */
  isBusy: boolean
  /** Another request is running — buttons are disabled */
  disabled: boolean
  onSetStatus: (status: Exclude<UserStatus, 'pending'>) => void
}
