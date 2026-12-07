export const ROUTES = {
  HOME: '/',
  MACHINE: '/machines/:machineId',
  METERS: '/machines/:machineId/meters',
  // S5 "Report a problem" — all roles, from the machine card
  INCIDENT_NEW: '/machines/:machineId/incident',
  // Task — all roles: the servicer fills in the report, the admin also manages it
  TASK: '/tasks/:taskId',
  // A7 "New task" — all roles: servicers open it from the machine card
  TASK_NEW: '/tasks/new',
  // Reports only via a task (spec §5, S3)
  REPORT: '/tasks/:taskId/report',
  // View a submitted report (machine history, completed task)
  SERVICE_RECORD: '/service-records/:recordId',
  // "My work" for a month — all roles (admins take tasks too)
  MY_STATS: '/stats',
  ADMIN_MACHINES: '/admin/machines',
  ADMIN_MACHINE_NEW: '/admin/machines/new',
  ADMIN_MACHINE_EDIT: '/admin/machines/:machineId',
  ADMIN_TASKS: '/admin/tasks',
  ADMIN_INCIDENTS: '/admin/incidents',
  ADMIN_INCIDENT: '/admin/incidents/:incidentId',
  ADMIN_USERS: '/admin/users',
  // A3: tabs in ?tab= (pending | active | blocked | stats); one servicer's work for a month
  ADMIN_USER_STATS: '/admin/users/:userId/stats',
  ADMIN_DICTIONARIES: '/admin/dictionaries',
  ADMIN_SETTINGS: '/admin/settings',
} as const
