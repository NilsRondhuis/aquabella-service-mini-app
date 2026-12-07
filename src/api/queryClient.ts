import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query'
import { isApiError } from './ApiError'
import { meQueryKey } from './queries/me'

const MAX_RETRIES = 2

// initData expires after a day: a 401 anywhere → refetch /api/me, and AuthGate shows the "open via the bot" screen
const onError = (error: unknown) => {
  if (isApiError(error, 401)) queryClient.resetQueries({ queryKey: meQueryKey })
}

export const queryClient = new QueryClient({
  queryCache: new QueryCache({ onError }),
  mutationCache: new MutationCache({ onError }),
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      // Retrying 4xx is pointless; retry network errors and 5xx
      retry: (failureCount, error) =>
        failureCount < MAX_RETRIES && (!isApiError(error) || error.status === 0 || error.status >= 500),
    },
  },
})
