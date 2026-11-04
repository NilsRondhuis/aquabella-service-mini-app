import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, unwrap } from '../client'
import type { MeterReadingCreate } from '../types'
import { machineQueryKey } from './machines'

export const meterReadingsQueryKey = (machineId: string) => ['meterReadings', machineId] as const

export const useMeterReadingsQuery = (machineId: string) =>
  useQuery({
    queryKey: meterReadingsQueryKey(machineId),
    queryFn: ({ signal }) =>
      unwrap(api.GET('/api/machines/{id}/meter-readings', { params: { path: { id: machineId } }, signal })),
  })

export const useCreateMeterReadingMutation = (machineId: string) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (body: MeterReadingCreate) =>
      unwrap(api.POST('/api/machines/{id}/meter-readings', { params: { path: { id: machineId } }, body })),
    // 409 теж означає, що показання вже є, — оновлюємо історію в обох випадках
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: meterReadingsQueryKey(machineId) }),
        queryClient.invalidateQueries({ queryKey: machineQueryKey(machineId) }),
      ]),
  })
}
