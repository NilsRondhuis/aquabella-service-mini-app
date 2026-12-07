import { generatePath } from 'react-router'
import { ROUTES } from '../constants/routes'
import { TASK_TABS } from '../constants/task'
import { USER_TABS } from '../constants/users'

// ?screen= values from bot buttons (spec §4)
const SCREENS = {
  REPORT: 'report',
  MACHINE: 'machine',
  MACHINES: 'machines',
  MACHINE_NEW: 'machine-new',
  TASKS: 'tasks',
  TASK_NEW: 'task-new',
  INCIDENT_NEW: 'incident-new',
  SERVICERS: 'servicers',
  MY_STATS: 'my-stats',
} as const

/** Home ?section=: which block to start from */
export const HOME_SECTIONS = {
  MACHINES: 'machines',
} as const

const withQuery = (path: string, query: Record<string, string>) => `${path}?${new URLSearchParams(query)}`

/**
 * Initial route from launch params. Unknown screen → home.
 * AdminRoute sends non-admins from admin screens back to home
 */
export const getInitialPath = (search = window.location.search): string => {
  const params = new URLSearchParams(search)
  const screen = params.get('screen')
  const machineId = params.get('machineId')

  switch (screen) {
    // Reports only via a task; the form takes the machine from the task
    case SCREENS.REPORT: {
      const taskId = params.get('taskId')
      if (!taskId) break
      return generatePath(ROUTES.REPORT, { taskId })
    }
    // SIM top-up reminder in the bot → machine card
    case SCREENS.MACHINE:
      if (!machineId) break
      return generatePath(ROUTES.MACHINE, { machineId })
    // For the admin — A1 (stage 3)
    case SCREENS.MACHINES:
      return withQuery(ROUTES.HOME, { section: HOME_SECTIONS.MACHINES })
    case SCREENS.MACHINE_NEW:
      return ROUTES.ADMIN_MACHINE_NEW
    case SCREENS.TASKS: {
      const status = params.get('status')
      const tab = TASK_TABS.find((value) => value === status)
      return tab ? withQuery(ROUTES.ADMIN_TASKS, { status: tab }) : ROUTES.ADMIN_TASKS
    }
    // "🔁 Follow-up task" under a report: machineId + type=followup; "📌 Create task" under an incident: + incidentId
    case SCREENS.TASK_NEW: {
      const type = params.get('type')
      const incidentId = params.get('incidentId')
      const query = { ...(machineId && { machineId }), ...(type && { type }), ...(incidentId && { incidentId }) }
      return Object.keys(query).length ? withQuery(ROUTES.TASK_NEW, query) : ROUTES.TASK_NEW
    }
    // Machine card in the bot → "⚠️ Report a problem": the app closes after success
    case SCREENS.INCIDENT_NEW:
      if (!machineId) break
      return generatePath(ROUTES.INCIDENT_NEW, { machineId })
    // "👷 Servicers": tab=stats — "Monthly work"; without tab the screen opens pending requests if there are any
    case SCREENS.SERVICERS: {
      const tab = USER_TABS.find((value) => value === params.get('tab'))
      return tab ? withQuery(ROUTES.ADMIN_USERS, { tab }) : ROUTES.ADMIN_USERS
    }
    // "👤 Profile" → "📊 My monthly work" (any role) — current month
    case SCREENS.MY_STATS:
      return ROUTES.MY_STATS
  }

  return ROUTES.HOME
}
