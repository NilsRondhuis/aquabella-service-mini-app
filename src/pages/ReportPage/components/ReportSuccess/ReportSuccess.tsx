import { useEffect } from 'react'
import { useNavigate } from 'react-router'
import { Button } from '../../../../components/UI/Button'
import { Placeholder } from '../../../../components/UI/Placeholder'
import { ROUTES } from '../../../../constants/routes'
import { closeApp, isMockedTelegram } from '../../../../lib/telegram'
import styles from './ReportSuccess.module.scss'

const CLOSE_DELAY_MS = 2000

/** "Report sent ✅" and closing the mini-app after 2 s — the servicer returns to the chat (spec §5) */
export const ReportSuccess = () => {
  const navigate = useNavigate()

  useEffect(() => {
    const timer = setTimeout(closeApp, CLOSE_DELAY_MS)
    return () => clearTimeout(timer)
  }, [])

  return (
    <Placeholder
      fullScreen
      icon="✅"
      title="Звіт надіслано"
      description="Задачу закрито, адмін отримав звіт у боті"
      action={
        <div className={styles.actions}>
          <Button stretched onClick={closeApp}>
            Закрити
          </Button>
          {/* Outside Telegram there is nothing to close — let the user go back */}
          {isMockedTelegram() && (
            <Button stretched variant="secondary" onClick={() => navigate(ROUTES.HOME, { replace: true })}>
              На головну
            </Button>
          )}
        </div>
      }
    />
  )
}
