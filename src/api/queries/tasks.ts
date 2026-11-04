import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, unwrap } from '../client'
import type { Task, TaskCreate, TaskStatus } from '../types'
import { statsQueryKey } from './stats'

// Усі ключі задач під одним префіксом — після будь-якої дії оновлюємо списки й лічильники разом
export const tasksQueryKey = ['tasks'] as const

const taskQueryKey = (id: string) => [...tasksQueryKey, 'item', id] as const

/** S1: тільки поточні — взяті мною в роботу; історія виконаних тут не потрібна (§5 ТЗ) */
export const useMyTasksQuery = () =>
  useQuery({
    queryKey: [...tasksQueryKey, 'mine'],
    queryFn: ({ signal }) =>
      unwrap(api.GET('/api/tasks', { params: { query: { scope: 'mine', status: 'claimed' } }, signal })),
  })

/** A6: усі задачі з певним статусом (тільки адмін) */
export const useTasksQuery = (status: TaskStatus) =>
  useQuery({
    queryKey: [...tasksQueryKey, 'all', status],
    queryFn: ({ signal }) =>
      unwrap(api.GET('/api/tasks', { params: { query: { scope: 'all', status } }, signal })),
  })

export const useTaskCountsQuery = ({ enabled = true } = {}) =>
  useQuery({
    queryKey: [...tasksQueryKey, 'counts'],
    queryFn: ({ signal }) => unwrap(api.GET('/api/tasks/counts', { signal })),
    enabled,
  })

export const useTaskQuery = (id: string) =>
  useQuery({
    queryKey: taskQueryKey(id),
    queryFn: ({ signal }) => unwrap(api.GET('/api/tasks/{id}', { params: { path: { id } }, signal })),
  })

const useTaskMutation = <TVariables>(mutationFn: (variables: TVariables) => Promise<Task>) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn,
    onSuccess: (task) => queryClient.setQueryData(taskQueryKey(task.id), task),
    // 409 теж: статус уже змінився — перезавантажуємо задачу, списки, лічильники й «зараз у роботі»
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: tasksQueryKey }),
        queryClient.invalidateQueries({ queryKey: statsQueryKey }),
      ]),
  })
}

export const useAssignTaskMutation = (id: string) =>
  useTaskMutation((userId: string) =>
    unwrap(api.POST('/api/tasks/{id}/assign', { params: { path: { id } }, body: { userId } })),
  )

export const useReopenTaskMutation = (id: string) =>
  useTaskMutation(() => unwrap(api.POST('/api/tasks/{id}/reopen', { params: { path: { id } } })))

export const useCancelTaskMutation = (id: string) =>
  useTaskMutation(() => unwrap(api.POST('/api/tasks/{id}/cancel', { params: { path: { id } } })))

export const useCreateTaskMutation = () =>
  useTaskMutation((body: TaskCreate) => unwrap(api.POST('/api/tasks', { body })))
