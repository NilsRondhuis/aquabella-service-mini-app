import { hideBackButton, onBackButtonClick, showBackButton } from '@telegram-apps/sdk-react'
import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { ROUTES } from '../constants/routes'
import { isEntryState } from '../lib/navigationState'
import { closeApp } from '../lib/telegram'

// Key of the first memory-router entry — the screen the app was opened on
const INITIAL_LOCATION_KEY = 'default'

/** The screen opened from the bot (or one that replaced it) — going back from it can only close the app */
export const useIsInitialScreen = () => {
  const { key, state } = useLocation()
  return key === INITIAL_LOCATION_KEY || isEntryState(state)
}

/**
 * Telegram BackButton on every nested screen (spec §7).
 * On a screen opened directly from the bot it closes the app and returns to the chat (§4)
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
