import { keepPreviousData, useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, unwrap } from '../client'
import type { MachineCreate, MachineUpdate } from '../types'
import { tasksQueryKey } from './tasks'

const PAGE_SIZE = 20

export const machinesQueryKey = ['machines'] as const

export const machineQueryKey = (id: string) => [...machinesQueryKey, id] as const

interface MachinesFilter {
  search?: string
  includeInactive?: boolean
}

export const useMachinesInfiniteQuery = ({ search, includeInactive }: MachinesFilter = {}) =>
  useInfiniteQuery({
    queryKey: [...machinesQueryKey, 'list', { search, includeInactive }],
    queryFn: ({ pageParam, signal }) =>
      unwrap(
        api.GET('/api/machines', {
          params: { query: { page: pageParam, limit: PAGE_SIZE, search: search || undefined, includeInactive } },
          signal,
        }),
      ),
    initialPageParam: 1,
    getNextPageParam: ({ page, pages }) => (page < pages ? page + 1 : undefined),
    // Під час набору пошуку лишаємо старий список, а не скелетон
    placeholderData: keepPreviousData,
  })

export const useCreateMachineMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (body: MachineCreate) => unwrap(api.POST('/api/machines', { body })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: machinesQueryKey }),
  })
}

/** (admin) PATCH — тільки змінені поля */
export const useUpdateMachineMutation = (id: string) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (body: MachineUpdate) => unwrap(api.PATCH('/api/machines/{id}', { params: { path: { id } }, body })),
    // Відповідь без lastMeterReading — перезапитуємо картку, а не підставляємо
    onSuccess: () => queryClient.invalidateQueries({ queryKey: machinesQueryKey }),
  })
}

/** (admin) Видалення незворотне: відкриті задачі скасовуються, історія лишається */
export const useDeleteMachineMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => unwrap(api.DELETE('/api/machines/{id}', { params: { path: { id } } })),
    onSuccess: ({ id }) => {
      queryClient.removeQueries({ queryKey: machineQueryKey(id) })
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: machinesQueryKey }),
        queryClient.invalidateQueries({ queryKey: tasksQueryKey }),
      ])
    },
  })
}

/** Порожній id — запит не робиться (автомат ще не вибрано) */
export const useMachineQuery = (id: string) =>
  useQuery({
    queryKey: machineQueryKey(id),
    queryFn: ({ signal }) => unwrap(api.GET('/api/machines/{id}', { params: { path: { id } }, signal })),
    enabled: Boolean(id),
  })
