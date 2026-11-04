import { getErrorText } from '../../api/ApiError'
import { Button } from '../UI/Button'
import { Placeholder } from '../UI/Placeholder'
import type { ErrorStateProps } from './ErrorState.types'

export const ErrorState = ({ error, onRetry, fullScreen, compact }: ErrorStateProps) => (
  <Placeholder
    icon="⚠️"
    title="Не вдалося завантажити"
    description={getErrorText(error)}
    action={
      onRetry && (
        <Button variant={compact ? 'secondary' : 'primary'} onClick={onRetry}>
          Повторити
        </Button>
      )
    }
    fullScreen={fullScreen}
    compact={compact}
  />
)
