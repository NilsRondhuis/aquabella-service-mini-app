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
    // Довідники змінює тільки адмін і рідко
    staleTime: 5 * 60_000,
  })

/** Довідники як мапи за key — для назв і одиниць у картці й звіті */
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

// Будь-яка зміна адмінського списку змінює й активні довідники форм
const invalidateDictionaries = (queryClient: QueryClient, listKey: readonly string[]) =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: dictionariesQueryKey }),
    queryClient.invalidateQueries({ queryKey: listKey }),
  ])

/** (admin) Усі роботи, включно з вимкненими */
export const useWorkTypesQuery = () =>
  useQuery({
    queryKey: workTypesQueryKey,
    queryFn: ({ signal }) => unwrap(api.GET('/api/work-types', { signal })),
  })

/** (admin) Усі показники, включно з вимкненими */
export const useMetricDefinitionsQuery = () =>
  useQuery({
    queryKey: metricDefinitionsQueryKey,
    queryFn: ({ signal }) => unwrap(api.GET('/api/metric-definitions', { signal })),
  })

/** (admin) Нова робота в довіднику */
export const useCreateWorkTypeMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (body: WorkTypeCreate) => unwrap(api.POST('/api/work-types', { body })),
    onSuccess: (workType) => {
      // Одразу в списку форми задачі, не чекаючи перезапиту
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

/** Видалення: невикористану роботу бекенд видаляє, використану — лише вимикає (deleted: false) */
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
