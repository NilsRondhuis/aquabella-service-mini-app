import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, unwrap } from '../client'
import type { SettingsUpdate } from '../types'

export const settingsQueryKey = ['settings'] as const

/** Settings (readable by everyone — the task form uses defaultDueDays; only the admin can change them) */
export const useSettingsQuery = () =>
  useQuery({
    queryKey: settingsQueryKey,
    queryFn: ({ signal }) => unwrap(api.GET('/api/settings', { signal })),
    staleTime: 5 * 60_000,
  })

/** (admin) A5: changed fields only */
export const useUpdateSettingsMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (body: SettingsUpdate) => unwrap(api.PATCH('/api/settings', { body })),
    onSuccess: (settings) => queryClient.setQueryData(settingsQueryKey, settings),
  })
}
