import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query'
import { isApiError } from './ApiError'
import { meQueryKey } from './queries/me'

const MAX_RETRIES = 2

// initData застаріває за добу: 401 будь-де → перезапит /api/me, і AuthGate покаже екран «через бота»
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
      // 4xx повторювати безглуздо; повторюємо мережу та 5xx
      retry: (failureCount, error) =>
        failureCount < MAX_RETRIES && (!isApiError(error) || error.status === 0 || error.status >= 500),
    },
  },
})
