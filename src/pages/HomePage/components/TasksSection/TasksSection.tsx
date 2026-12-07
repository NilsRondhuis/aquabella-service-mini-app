import { generatePath, useNavigate } from 'react-router'
import { useMyTasksQuery } from '../../../../api/queries/tasks'
import { ErrorState } from '../../../../components/ErrorState'
import { TaskCell } from '../../../../components/TaskCell'
import { Placeholder } from '../../../../components/UI/Placeholder'
import { Section } from '../../../../components/UI/Section'
import { Skeleton } from '../../../../components/UI/Skeleton'
import { ROUTES } from '../../../../constants/routes'

/** S1 "My tasks" — claimed ones. Tap → task, and from there "Fill in report" */
export const TasksSection = () => {
  const navigate = useNavigate()
  const { data: tasks, error, isPending, refetch } = useMyTasksQuery()

  const renderContent = () => {
    if (isPending) return <Skeleton rows={2} />
    if (error) return <ErrorState compact error={error} onRetry={() => refetch()} />
    if (!tasks.length) {
      return <Placeholder compact title="Задач у роботі немає" description="Нові задачі приходять у групу в боті" />
    }

    // The status is always the same ("In progress") — do not show it on the right
    return tasks.map((task) => (
      <TaskCell
        key={task.id}
        task={task}
        showStatus={false}
        onClick={() => navigate(generatePath(ROUTES.TASK, { taskId: task.id }))}
      />
    ))
  }

  return <Section header="Мої задачі">{renderContent()}</Section>
}
