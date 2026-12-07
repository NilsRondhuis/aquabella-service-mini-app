import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, unwrap } from '../client'
import type { UserStatus } from '../types'
import { statsQueryKey } from './stats'

export const usersQueryKey = ['users'] as const

/** (admin) Bot users by status */
export const useUsersQuery = (status: UserStatus, { enabled = true } = {}) =>
  useQuery({
    queryKey: [...usersQueryKey, status],
    queryFn: ({ signal }) => unwrap(api.GET('/api/users', { params: { query: { status } }, signal })),
    enabled,
  })

/**
 * (admin) A3: approve / reject a request, block / unblock.
 * The user moves between tabs, and "Monthly work" shows active users only — refresh everything
 */
export const useUpdateUserStatusMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: Exclude<UserStatus, 'pending'> }) =>
      unwrap(api.PATCH('/api/users/{id}/status', { params: { path: { id } }, body: { status } })),
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: usersQueryKey }),
        queryClient.invalidateQueries({ queryKey: statsQueryKey }),
      ]),
  })
}
