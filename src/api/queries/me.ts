import { useQuery } from '@tanstack/react-query'
import { api, unwrap } from '../client'

export const meQueryKey = ['me'] as const

export const useMeQuery = ({ enabled = true } = {}) =>
  useQuery({
    queryKey: meQueryKey,
    queryFn: () => unwrap(api.GET('/api/me')),
    enabled,
  })
