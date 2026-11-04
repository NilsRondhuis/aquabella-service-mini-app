import { useNavigate } from 'react-router'
import { useTaskCountsQuery } from '../../../../api/queries/tasks'
import { Cell } from '../../../../components/UI/Cell'
import { Section } from '../../../../components/UI/Section'
import { ROUTES } from '../../../../constants/routes'

/** Меню адміна на головній (§6 ТЗ). Решта розділів з'явиться з екранами A3 і A5 */
export const AdminMenu = () => {
  const navigate = useNavigate()
  const { data: counts } = useTaskCountsQuery()

  return (
    <Section header="Адміністрування">
      <Cell
        before="🗂"
        subtitle={counts && `Відкриті: ${counts.open} · В роботі: ${counts.claimed}`}
        onClick={() => navigate(ROUTES.ADMIN_TASKS)}
      >
        Задачі
      </Cell>
      <Cell before="📤" onClick={() => navigate(ROUTES.ADMIN_TASK_NEW)}>
        Нова задача
      </Cell>
      <Cell before="🏭" subtitle="Редагування, вимкнення, видалення" onClick={() => navigate(ROUTES.ADMIN_MACHINES)}>
        Автомати
      </Cell>
      <Cell before="➕" onClick={() => navigate(ROUTES.ADMIN_MACHINE_NEW)}>
        Додати автомат
      </Cell>
      <Cell before="📚" subtitle="Важливі показники для звіту та список робіт" onClick={() => navigate(ROUTES.ADMIN_DICTIONARIES)}>
        Довідники
      </Cell>
      <Cell before="👷" subtitle="Хто скільки виконав і на яку суму" onClick={() => navigate(ROUTES.ADMIN_STATS)}>
        Роботи за місяць
      </Cell>
    </Section>
  )
}
