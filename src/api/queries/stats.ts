import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { api, unwrap } from '../client'

// Скидається після звіту й дій із задачами — змінюються «виконано» і «зараз у роботі»
export const statsQueryKey = ['stats'] as const

/**
 * Роботи за місяць: без userId — свої («Мої роботи», S1), з userId — виконавця (A3, тільки адмін).
 * Під час перемикання місяця лишаємо попередні дані цього ж виконавця, щоб екран не блимав скелетоном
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

/** (admin) A3: усі активні виконавці з підсумком за місяць */
export const useStatsOverviewQuery = (month: string) =>
  useQuery({
    queryKey: [...statsQueryKey, 'overview', month],
    queryFn: ({ signal }) => unwrap(api.GET('/api/users/stats', { params: { query: { month } }, signal })),
    placeholderData: keepPreviousData,
  })
