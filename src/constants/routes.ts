export const ROUTES = {
  HOME: '/',
  MACHINE: '/machines/:machineId',
  METERS: '/machines/:machineId/meters',
  // Задача — для всіх ролей: сервісант заповнює звіт, адмін ще й керує
  TASK: '/tasks/:taskId',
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
  ADMIN_TASK_NEW: '/admin/tasks/new',
  ADMIN_USERS: '/admin/users',
  // A3 «Роботи за місяць»: усі виконавці → роботи одного
  ADMIN_STATS: '/admin/stats',
  ADMIN_USER_STATS: '/admin/stats/:userId',
  ADMIN_DICTIONARIES: '/admin/dictionaries',
  ADMIN_SETTINGS: '/admin/settings',
} as const
