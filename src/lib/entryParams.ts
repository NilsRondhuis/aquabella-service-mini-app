import { generatePath } from 'react-router'
import { ROUTES } from '../constants/routes'
import { TASK_TABS } from '../constants/task'

// Значення ?screen= з кнопок бота (§4 ТЗ)
const SCREENS = {
  REPORT: 'report',
  MACHINE: 'machine',
  MACHINES: 'machines',
  MACHINE_NEW: 'machine-new',
  TASKS: 'tasks',
  TASK_NEW: 'task-new',
} as const

/** ?section= головної: з якого блоку почати */
export const HOME_SECTIONS = {
  MACHINES: 'machines',
} as const

const withQuery = (path: string, query: Record<string, string>) => `${path}?${new URLSearchParams(query)}`

/**
 * Початковий маршрут за параметрами запуску. Невідомий screen — головна.
 * Адмінські екрани для не адміна AdminRoute поверне на головну
 */
export const getInitialPath = (search = window.location.search): string => {
  const params = new URLSearchParams(search)
  const screen = params.get('screen')
  const machineId = params.get('machineId')

  switch (screen) {
    // Звіт тільки по задачі; автомат форма бере із задачі
    case SCREENS.REPORT: {
      const taskId = params.get('taskId')
      if (!taskId) break
      return generatePath(ROUTES.REPORT, { taskId })
    }
    // Нагадування про поповнення SIM у боті → картка автомата
    case SCREENS.MACHINE:
      if (!machineId) break
      return generatePath(ROUTES.MACHINE, { machineId })
    // Для адміна — A1 (етап 3)
    case SCREENS.MACHINES:
      return withQuery(ROUTES.HOME, { section: HOME_SECTIONS.MACHINES })
    case SCREENS.MACHINE_NEW:
      return ROUTES.ADMIN_MACHINE_NEW
    case SCREENS.TASKS: {
      const status = params.get('status')
      const tab = TASK_TABS.find((value) => value === status)
      return tab ? withQuery(ROUTES.ADMIN_TASKS, { status: tab }) : ROUTES.ADMIN_TASKS
    }
    // «🔁 Повторна задача» під звітом у боті: machineId + type=followup
    case SCREENS.TASK_NEW: {
      const type = params.get('type')
      const query = { ...(machineId && { machineId }), ...(type && { type }) }
      return Object.keys(query).length ? withQuery(ROUTES.ADMIN_TASK_NEW, query) : ROUTES.ADMIN_TASK_NEW
    }
  }

  return ROUTES.HOME
}
