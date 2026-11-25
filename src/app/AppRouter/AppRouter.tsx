import { useState } from 'react'
import { createMemoryRouter, Navigate, RouterProvider } from 'react-router'
import { ROUTES } from '../../constants/routes'
import { getInitialPath } from '../../lib/entryParams'
import { HomePage } from '../../pages/HomePage'
import { IncidentFormPage } from '../../pages/IncidentFormPage'
import { MachinePage } from '../../pages/MachinePage'
import { MetersPage } from '../../pages/MetersPage'
import { ReportPage } from '../../pages/ReportPage'
import { ServiceRecordPage } from '../../pages/ServiceRecordPage'
import { TaskPage } from '../../pages/TaskPage'
import { WorkStatsPage } from '../../pages/WorkStatsPage'
import { AdminRoute } from '../AdminRoute'
import { Layout } from '../Layout'

// Адмінські екрани — окремими чанками: сервісант їх не завантажує
const adminRoutes = [
  { path: ROUTES.ADMIN_MACHINES, lazy: () => import('../../pages/MachinesAdminPage').then((m) => ({ Component: m.MachinesAdminPage })) },
  { path: ROUTES.ADMIN_MACHINE_NEW, lazy: () => import('../../pages/MachineFormPage').then((m) => ({ Component: m.MachineFormPage })) },
  { path: ROUTES.ADMIN_MACHINE_EDIT, lazy: () => import('../../pages/MachineFormPage').then((m) => ({ Component: m.MachineFormPage })) },
  { path: ROUTES.ADMIN_TASKS, lazy: () => import('../../pages/TasksPage').then((m) => ({ Component: m.TasksPage })) },
  { path: ROUTES.ADMIN_DICTIONARIES, lazy: () => import('../../pages/DictionariesPage').then((m) => ({ Component: m.DictionariesPage })) },
  { path: ROUTES.ADMIN_INCIDENTS, lazy: () => import('../../pages/IncidentsPage').then((m) => ({ Component: m.IncidentsPage })) },
  { path: ROUTES.ADMIN_INCIDENT, lazy: () => import('../../pages/IncidentPage').then((m) => ({ Component: m.IncidentPage })) },
  { path: ROUTES.ADMIN_SETTINGS, lazy: () => import('../../pages/SettingsPage').then((m) => ({ Component: m.SettingsPage })) },
  { path: ROUTES.ADMIN_USERS, lazy: () => import('../../pages/UsersPage').then((m) => ({ Component: m.UsersPage })) },
  // Той самий екран, що «Мої роботи», — вже в основному бандлі
  { path: ROUTES.ADMIN_USER_STATS, element: <WorkStatsPage /> },
]

// Memory history: адресного рядка в Telegram немає, а hash зайнятий параметрами запуску (#tgWebAppData)
const createRouter = () =>
  createMemoryRouter(
    [
      {
        element: <Layout />,
        children: [
          { path: ROUTES.HOME, element: <HomePage /> },
          { path: ROUTES.MACHINE, element: <MachinePage /> },
          { path: ROUTES.METERS, element: <MetersPage /> },
          { path: ROUTES.INCIDENT_NEW, element: <IncidentFormPage /> },
          { path: ROUTES.TASK, element: <TaskPage /> },
          // Окремим чанком: сервісант відкриває форму рідко — тільки з картки автомата
          { path: ROUTES.TASK_NEW, lazy: () => import('../../pages/TaskFormPage').then((m) => ({ Component: m.TaskFormPage })) },
          { path: ROUTES.REPORT, element: <ReportPage /> },
          { path: ROUTES.SERVICE_RECORD, element: <ServiceRecordPage /> },
          { path: ROUTES.MY_STATS, element: <WorkStatsPage /> },
          // Решта A1–A5 — далі в етапі 3
          { element: <AdminRoute />, children: adminRoutes },
          { path: '*', element: <Navigate to={ROUTES.HOME} replace /> },
        ],
      },
    ],
    // Перший екран — той, на який відкрили з бота; BackButton на ньому закриває застосунок
    { initialEntries: [getInitialPath()] },
  )

export const AppRouter = () => {
  const [router] = useState(createRouter)

  return <RouterProvider router={router} />
}
