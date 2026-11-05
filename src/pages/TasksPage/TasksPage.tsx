import { generatePath, useLocation, useNavigate } from 'react-router'
import { useTaskCountsQuery, useTasksQuery } from '../../api/queries/tasks'
import { ErrorState } from '../../components/ErrorState'
import { TaskCell } from '../../components/TaskCell'
import { Button } from '../../components/UI/Button'
import { Notice } from '../../components/UI/Notice'
import { Placeholder } from '../../components/UI/Placeholder'
import { Section } from '../../components/UI/Section'
import { Skeleton } from '../../components/UI/Skeleton'
import { Tabs } from '../../components/UI/Tabs'
import { ROUTES } from '../../constants/routes'
import { TASK_TAB_LABELS, TASK_TABS } from '../../constants/task'
import { useReplaceSearchParams } from '../../hooks/useReplaceSearchParams'
import { getNotice } from '../../lib/navigationState'
import styles from './TasksPage.module.scss'

type TaskTab = (typeof TASK_TABS)[number]

const EMPTY_TEXT: Record<TaskTab, string> = {
  open: 'Відкритих задач немає',
  claimed: 'Задач у роботі немає',
  done: 'Виконаних задач немає',
  cancelled: 'Скасованих задач немає',
}

/** A6 — задачі (адмін). Вкладка — у ?status=, щоб BackButton з деталей повертав на неї */
export const TasksPage = () => {
  const navigate = useNavigate()
  const { state } = useLocation()
  const [searchParams, setSearchParams] = useReplaceSearchParams()
  const tab: TaskTab = TASK_TABS.find((value) => value === searchParams.get('status')) ?? 'open'

  const counts = useTaskCountsQuery()
  const { data: tasks, error, isPending, refetch } = useTasksQuery(tab)
  const notice = getNotice(state)

  const renderContent = () => {
    if (isPending) return <Skeleton rows={4} />
    if (error) return <ErrorState compact error={error} onRetry={() => refetch()} />
    if (!tasks.length) return <Placeholder compact title={EMPTY_TEXT[tab]} />

    return tasks.map((task) => (
      <TaskCell
        key={task.id}
        task={task}
        showStatus={false}
        showAssignee={tab === 'claimed' || tab === 'done'}
        onClick={() => navigate(generatePath(ROUTES.TASK, { taskId: task.id }))}
      />
    ))
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Задачі</h1>
        <Button onClick={() => navigate(ROUTES.ADMIN_TASK_NEW)}>➕ Нова</Button>
      </header>

      {notice && <Notice variant="success">✅ {notice}</Notice>}

      <Tabs
        label="Статус задач"
        value={tab}
        // replace: перемикання вкладок не додає кроків для BackButton
        onChange={(status) => setSearchParams({ status })}
        items={TASK_TABS.map((value) => ({
          value,
          label: TASK_TAB_LABELS[value],
          count: value === 'open' || value === 'claimed' ? counts.data?.[value] : undefined,
        }))}
      />

      <Section>{renderContent()}</Section>
    </div>
  )
}
