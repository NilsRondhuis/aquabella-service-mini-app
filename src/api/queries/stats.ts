import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { api, unwrap } from '../client'

// Invalidated after a report and task actions — "done" and "in progress now" change
export const statsQueryKey = ['stats'] as const

/**
 * Work for a month: without userId — your own ("My work", S1); with userId — that servicer's (A3, admin only).
 * While switching months, keep the same servicer's previous data so the screen does not flash a skeleton
 */
export const useWorkStatsQuery = (userId: string | undefined, month: string) => {
  const owner = userId ?? 'me'

  return useQuery({
    queryKey: [...statsQueryKey, 'user', owner, month],
    queryFn: ({ signal }) =>
      userId
        ? unwrap(api.GET('/api/users/{id}/stats', { params: { path: { id: userId }, query: { month } }, signal }))
        : unwrap(api.GET('/api/me/stats', { params: { query: { month } }, signal })),
    placeholderData: (previous, previousQuery) => (previousQuery?.queryKey[2] === owner ? previous : undefined),
  })
}

/** (admin) A3: all active servicers with their monthly totals */
export const useStatsOverviewQuery = (month: string) =>
  useQuery({
    queryKey: [...statsQueryKey, 'overview', month],
    queryFn: ({ signal }) => unwrap(api.GET('/api/users/stats', { params: { query: { month } }, signal })),
    placeholderData: keepPreviousData,
  })
