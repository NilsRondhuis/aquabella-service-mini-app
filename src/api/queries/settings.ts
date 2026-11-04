import { useQuery } from '@tanstack/react-query'
import { api, unwrap } from '../client'

export const settingsQueryKey = ['settings'] as const

/** (admin) Налаштування: дедлайн задачі за замовчуванням, нагадування, тихі години */
export const useSettingsQuery = () =>
  useQuery({
    queryKey: settingsQueryKey,
    queryFn: ({ signal }) => unwrap(api.GET('/api/settings', { signal })),
    staleTime: 5 * 60_000,
  })
