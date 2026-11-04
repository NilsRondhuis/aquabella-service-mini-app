import { Outlet, ScrollRestoration } from 'react-router'
import { useBackButton } from '../../hooks/useBackButton'
import styles from './Layout.module.scss'

export const Layout = () => {
  useBackButton()

  return (
    <main className={styles.layout}>
      <Outlet />
      {/* Новий екран — згори; назад — на ту ж позицію списку */}
      <ScrollRestoration />
    </main>
  )
}
