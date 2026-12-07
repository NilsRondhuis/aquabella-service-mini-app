import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { useMemo } from 'react'
import { api, unwrap } from '../client'
import type {
  Dictionaries,
  MetricDefinitionCreate,
  MetricDefinitionUpdate,
  WorkTypeCreate,
  WorkTypeUpdate,
} from '../types'

export const dictionariesQueryKey = ['dictionaries'] as const
export const workTypesQueryKey = ['workTypes'] as const
export const metricDefinitionsQueryKey = ['metricDefinitions'] as const

export const useDictionariesQuery = () =>
  useQuery({
    queryKey: dictionariesQueryKey,
    queryFn: ({ signal }) => unwrap(api.GET('/api/dictionaries', { signal })),
    // Dictionaries are changed only by the admin, and rarely
    staleTime: 5 * 60_000,
  })

/** Dictionaries as maps by key — for labels and units on the machine card and in reports */
export const useDictionaryMaps = () => {
  const { data } = useDictionariesQuery()

  return useMemo(
    () => ({
      metrics: new Map(data?.metrics.map((metric) => [metric.key, metric])),
      workTypes: new Map(data?.workTypes.map((workType) => [workType.key, workType])),
    }),
    [data],
  )
}

// Any change to the admin list also changes the active form dictionaries
const invalidateDictionaries = (queryClient: QueryClient, listKey: readonly string[]) =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: dictionariesQueryKey }),
    queryClient.invalidateQueries({ queryKey: listKey }),
  ])

/** (admin) All work types, including disabled ones */
export const useWorkTypesQuery = () =>
  useQuery({
    queryKey: workTypesQueryKey,
    queryFn: ({ signal }) => unwrap(api.GET('/api/work-types', { signal })),
  })

/** (admin) All metrics, including disabled ones */
export const useMetricDefinitionsQuery = () =>
  useQuery({
    queryKey: metricDefinitionsQueryKey,
    queryFn: ({ signal }) => unwrap(api.GET('/api/metric-definitions', { signal })),
  })

/** (admin) New work type in the dictionary */
export const useCreateWorkTypeMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (body: WorkTypeCreate) => unwrap(api.POST('/api/work-types', { body })),
    onSuccess: (workType) => {
      // Show it in the task form list right away, without waiting for a refetch
      queryClient.setQueryData<Dictionaries>(dictionariesQueryKey, (current) =>
        current ? { ...current, workTypes: [...current.workTypes, workType] } : current,
      )
      return invalidateDictionaries(queryClient, workTypesQueryKey)
    },
  })
}

export const useUpdateWorkTypeMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: WorkTypeUpdate }) =>
      unwrap(api.PATCH('/api/work-types/{id}', { params: { path: { id } }, body })),
    onSuccess: () => invalidateDictionaries(queryClient, workTypesQueryKey),
  })
}

/** Delete: an unused work type is deleted by the backend, a used one is only disabled (deleted: false) */
export const useDeleteWorkTypeMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => unwrap(api.DELETE('/api/work-types/{id}', { params: { path: { id } } })),
    onSuccess: () => invalidateDictionaries(queryClient, workTypesQueryKey),
  })
}

export const useCreateMetricMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (body: MetricDefinitionCreate) => unwrap(api.POST('/api/metric-definitions', { body })),
    onSuccess: () => invalidateDictionaries(queryClient, metricDefinitionsQueryKey),
  })
}

export const useUpdateMetricMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: MetricDefinitionUpdate }) =>
      unwrap(api.PATCH('/api/metric-definitions/{id}', { params: { path: { id } }, body })),
    onSuccess: () => invalidateDictionaries(queryClient, metricDefinitionsQueryKey),
  })
}
