import { useNavigate } from 'react-router'
import { useIncidentsQuery } from '../../../../api/queries/incidents'
import { useTaskCountsQuery } from '../../../../api/queries/tasks'
import { useUsersQuery } from '../../../../api/queries/users'
import { Cell } from '../../../../components/UI/Cell'
import { Section } from '../../../../components/UI/Section'
import { ROUTES } from '../../../../constants/routes'

/** Admin menu on the home screen (spec §6) */
export const AdminMenu = () => {
  const navigate = useNavigate()
  const { data: counts } = useTaskCountsQuery()
  const { data: openIncidents } = useIncidentsQuery('open')
  const { data: pendingUsers } = useUsersQuery('pending')

  return (
    <Section header="Адміністрування">
      <Cell
        before="🗂"
        subtitle={counts && `Відкриті: ${counts.open} · В роботі: ${counts.claimed}`}
        onClick={() => navigate(ROUTES.ADMIN_TASKS)}
      >
        Задачі
      </Cell>
      <Cell before="📤" onClick={() => navigate(ROUTES.TASK_NEW)}>
        Нова задача
      </Cell>
      <Cell
        before="⚠️"
        subtitle={openIncidents && (openIncidents.length ? `Відкриті: ${openIncidents.length}` : 'Відкритих немає')}
        onClick={() => navigate(ROUTES.ADMIN_INCIDENTS)}
      >
        Проблеми
      </Cell>
      <Cell before="🏭" subtitle="Редагування, вимкнення, видалення" onClick={() => navigate(ROUTES.ADMIN_MACHINES)}>
        Автомати
      </Cell>
      <Cell before="➕" onClick={() => navigate(ROUTES.ADMIN_MACHINE_NEW)}>
        Додати автомат
      </Cell>
      <Cell
        before="📚"
        subtitle="Важливі показники для звіту та список робіт"
        onClick={() => navigate(ROUTES.ADMIN_DICTIONARIES)}
      >
        Довідники
      </Cell>
      <Cell
        before="👷"
        subtitle={pendingUsers?.length ? `Нові заявки: ${pendingUsers.length}` : 'Заявки, блокування, роботи за місяць'}
        onClick={() => navigate(ROUTES.ADMIN_USERS)}
      >
        Сервісанти
      </Cell>
      <Cell before="⚙️" subtitle="Нагадування й дедлайн задачі" onClick={() => navigate(ROUTES.ADMIN_SETTINGS)}>
        Налаштування
      </Cell>
    </Section>
  )
}
