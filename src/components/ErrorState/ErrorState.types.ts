export interface ErrorStateProps {
  error: unknown
  onRetry?: () => void
  fullScreen?: boolean
  compact?: boolean
}
