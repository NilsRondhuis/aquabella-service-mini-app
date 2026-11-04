import { useQuery } from '@tanstack/react-query'
import { api, unwrap } from '../client'
import type { UserStatus } from '../types'

export const usersQueryKey = ['users'] as const

/** (admin) Користувачі бота за статусом */
export const useUsersQuery = (status: UserStatus, { enabled = true } = {}) =>
  useQuery({
    queryKey: [...usersQueryKey, status],
    queryFn: ({ signal }) => unwrap(api.GET('/api/users', { params: { query: { status } }, signal })),
    enabled,
  })
