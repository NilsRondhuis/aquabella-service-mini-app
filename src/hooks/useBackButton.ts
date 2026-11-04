import { hideBackButton, onBackButtonClick, showBackButton } from '@telegram-apps/sdk-react'
import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { ROUTES } from '../constants/routes'
import { isEntryState } from '../lib/navigationState'
import { closeApp } from '../lib/telegram'

// Ключ першого запису memory-router — екран, на який застосунок відкрили
const INITIAL_LOCATION_KEY = 'default'

/** Екран, на який відкрили з бота (або яким його замінили) — назад з нього тільки закрити застосунок */
export const useIsInitialScreen = () => {
  const { key, state } = useLocation()
  return key === INITIAL_LOCATION_KEY || isEntryState(state)
}

/**
 * Telegram BackButton на всіх вкладених екранах (§7 ТЗ).
 * На екрані, відкритому напряму з бота, — закриває застосунок і повертає в чат (§4)
 */
export const useBackButton = () => {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const isInitialScreen = useIsInitialScreen()

  useEffect(() => {
    if (pathname === ROUTES.HOME && isInitialScreen) {
      hideBackButton.ifAvailable()
      return
    }

    showBackButton.ifAvailable()
    const [subscribed, off] = onBackButtonClick.ifAvailable(() => (isInitialScreen ? closeApp() : navigate(-1)))
    return subscribed ? off : undefined
  }, [pathname, isInitialScreen, navigate])
}
