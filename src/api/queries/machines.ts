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
    // While typing a search, keep the previous list instead of showing a skeleton
    placeholderData: keepPreviousData,
  })

export const useCreateMachineMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (body: MachineCreate) => unwrap(api.POST('/api/machines', { body })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: machinesQueryKey }),
  })
}

/** (admin) PATCH — changed fields only */
export const useUpdateMachineMutation = (id: string) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (body: MachineUpdate) => unwrap(api.PATCH('/api/machines/{id}', { params: { path: { id } }, body })),
    // The response has no lastMeterReading — refetch the card instead of patching the cache
    onSuccess: () => queryClient.invalidateQueries({ queryKey: machinesQueryKey }),
  })
}

/** (admin) Deletion is irreversible: open tasks are cancelled, history is kept */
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

/** Empty id — no request is made (no machine selected yet) */
export const useMachineQuery = (id: string) =>
  useQuery({
    queryKey: machineQueryKey(id),
    queryFn: ({ signal }) => unwrap(api.GET('/api/machines/{id}', { params: { path: { id } }, signal })),
    enabled: Boolean(id),
  })
