export const ROUTES = {
  HOME: '/',
  MACHINE: '/machines/:machineId',
  METERS: '/machines/:machineId/meters',
  // S5 «Повідомити про проблему» — для всіх ролей, з картки автомата
  INCIDENT_NEW: '/machines/:machineId/incident',
  // Задача — для всіх ролей: сервісант заповнює звіт, адмін ще й керує
  TASK: '/tasks/:taskId',
  // A7 «Нова задача» — для всіх ролей: сервісант відкриває з картки автомата
  TASK_NEW: '/tasks/new',
  // Звіт тільки по задачі (§5 ТЗ, S3)
  REPORT: '/tasks/:taskId/report',
  // Перегляд надісланого звіту (історія автомата, виконана задача)
  SERVICE_RECORD: '/service-records/:recordId',
  // «Мої роботи» за місяць — для всіх ролей (адмін теж бере задачі)
  MY_STATS: '/stats',
  ADMIN_MACHINES: '/admin/machines',
  ADMIN_MACHINE_NEW: '/admin/machines/new',
  ADMIN_MACHINE_EDIT: '/admin/machines/:machineId',
  ADMIN_TASKS: '/admin/tasks',
  ADMIN_INCIDENTS: '/admin/incidents',
  ADMIN_INCIDENT: '/admin/incidents/:incidentId',
  ADMIN_USERS: '/admin/users',
  // A3: вкладки в ?tab= (pending | active | blocked | stats); роботи одного виконавця за місяць
  ADMIN_USER_STATS: '/admin/users/:userId/stats',
  ADMIN_DICTIONARIES: '/admin/dictionaries',
  ADMIN_SETTINGS: '/admin/settings',
} as const
