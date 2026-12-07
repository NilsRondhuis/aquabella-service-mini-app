import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, unwrap } from '../client'
import type { Incident, IncidentCreate, IncidentStatus } from '../types'
import { machinesQueryKey } from './machines'

export const incidentsQueryKey = ['incidents'] as const

const incidentQueryKey = (id: string) => [...incidentsQueryKey, 'item', id] as const

/** (admin) A8: incidents by status, newest first */
export const useIncidentsQuery = (status: IncidentStatus) =>
  useQuery({
    queryKey: [...incidentsQueryKey, 'list', status],
    queryFn: ({ signal }) => unwrap(api.GET('/api/incidents', { params: { query: { status } }, signal })),
  })

/** Admin or the reporter. Without an id no request is made (task form without ?incidentId=) */
export const useIncidentQuery = (id: string | null) =>
  useQuery({
    queryKey: incidentQueryKey(id ?? ''),
    queryFn: ({ signal }) => unwrap(api.GET('/api/incidents/{id}', { params: { path: { id: id ?? '' } }, signal })),
    enabled: Boolean(id),
  })

/** S5: the backend raises the machine status itself — refetch the machine card and machine lists */
export const useCreateIncidentMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (body: IncidentCreate) => unwrap(api.POST('/api/incidents', { body })),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: incidentsQueryKey }),
        queryClient.invalidateQueries({ queryKey: machinesQueryKey }),
      ]),
  })
}

/** (admin) Resolve without a task. 409 means it is already resolved (by the admin or a report): refetch */
export const useResolveIncidentMutation = (id: string) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => unwrap(api.POST('/api/incidents/{id}/resolve', { params: { path: { id } } })),
    onSuccess: (incident: Incident) => queryClient.setQueryData(incidentQueryKey(id), incident),
    onSettled: () => queryClient.invalidateQueries({ queryKey: incidentsQueryKey }),
  })
}
