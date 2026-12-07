import { Outlet, ScrollRestoration } from 'react-router'
import { useBackButton } from '../../hooks/useBackButton'
import styles from './Layout.module.scss'

export const Layout = () => {
  useBackButton()

  return (
    <main className={styles.layout}>
      <Outlet />
      {/* New screen — from the top; going back — to the same list position */}
      <ScrollRestoration />
    </main>
  )
}
