import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, unwrap } from '../client'
import type { ServiceRecordCreate } from '../types'
import { incidentsQueryKey } from './incidents'
import { machineQueryKey } from './machines'
import { statsQueryKey } from './stats'
import { tasksQueryKey } from './tasks'

export const serviceRecordsQueryKey = ['serviceRecords'] as const

const HISTORY_LIMIT = 3

/** S2: latest reports for the machine (full history lives in Google Sheets) */
export const useMachineServiceRecordsQuery = (machineId: string) =>
  useQuery({
    queryKey: [...serviceRecordsQueryKey, 'machine', machineId],
    queryFn: ({ signal }) =>
      unwrap(
        api.GET('/api/machines/{id}/service-records', {
          params: { path: { id: machineId }, query: { limit: HISTORY_LIMIT } },
          signal,
        }),
      ),
  })

export const useServiceRecordQuery = (id: string) =>
  useQuery({
    queryKey: [...serviceRecordsQueryKey, 'item', id],
    queryFn: ({ signal }) => unwrap(api.GET('/api/service-records/{id}', { params: { path: { id } }, signal })),
  })

export const useCreateServiceRecordMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (body: ServiceRecordCreate) => unwrap(api.POST('/api/service-records', { body })),
    // Task closed; machine card, history and "My work" refreshed; open incidents on the machine resolved
    onSuccess: (record) =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: incidentsQueryKey }),
        queryClient.invalidateQueries({ queryKey: tasksQueryKey }),
        queryClient.invalidateQueries({ queryKey: statsQueryKey }),
        queryClient.invalidateQueries({ queryKey: machineQueryKey(record.machineId) }),
        queryClient.invalidateQueries({ queryKey: serviceRecordsQueryKey }),
      ]),
  })
}
