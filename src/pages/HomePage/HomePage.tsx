import { Navigate, useSearchParams } from 'react-router'
import { ROLE_LABELS } from '../../constants/roles'
import { ROUTES } from '../../constants/routes'
import { useIsInitialScreen } from '../../hooks/useBackButton'
import { useCurrentUser } from '../../hooks/useCurrentUser'
import { HOME_SECTIONS } from '../../lib/entryParams'
import { createLocationState } from '../../lib/navigationState'
import { AdminMenu } from './components/AdminMenu'
import { MachinesSection } from './components/MachinesSection'
import { StatsSection } from './components/StatsSection'
import { TasksSection } from './components/TasksSection'
import styles from './HomePage.module.scss'

/** S1 — головна. Адмін бачить ще меню адміністрування */
export const HomePage = () => {
  const { user, isAdmin } = useCurrentUser()
  const isInitialScreen = useIsInitialScreen()
  const [searchParams] = useSearchParams()
  // Кнопка бота «Відкрити список» — автомати першими
  const machinesFirst = searchParams.get('section') === HOME_SECTIONS.MACHINES

  // ?screen=machines: адміну — A1 (§4 ТЗ). Роль відома тільки тут, тому не в getInitialPath
  if (machinesFirst && isAdmin) {
    return <Navigate to={ROUTES.ADMIN_MACHINES} replace state={createLocationState({ entry: isInitialScreen })} />
  }

  return (
    <div className={styles.home}>
      <header className={styles.header}>
        <h1 className={styles.title}>{user.name}</h1>
        <p className={styles.role}>{ROLE_LABELS[user.role]}</p>
      </header>

      {machinesFirst ? (
        <>
          <MachinesSection />
          <TasksSection />
          <StatsSection />
        </>
      ) : (
        <>
          {isAdmin && <AdminMenu />}
          <TasksSection />
          <StatsSection />
          <MachinesSection />
        </>
      )}
    </div>
  )
}
