import { useEffect } from 'react'
import { Button } from '../../../../components/UI/Button'
import { Placeholder } from '../../../../components/UI/Placeholder'
import { closeApp, isMockedTelegram } from '../../../../lib/telegram'
import type { IncidentSuccessProps } from './IncidentSuccess.types'
import styles from './IncidentSuccess.module.scss'

const CLOSE_DELAY_MS = 2000

/** "Thank you!" after S5. Opened from the bot — close the app after 2 s, like after a report (spec §4) */
export const IncidentSuccess = ({ closesApp, onBackToMachine }: IncidentSuccessProps) => {
  useEffect(() => {
    if (!closesApp) return
    const timer = setTimeout(closeApp, CLOSE_DELAY_MS)
    return () => clearTimeout(timer)
  }, [closesApp])

  const backButton = (
    <Button stretched variant={closesApp ? 'secondary' : 'primary'} onClick={onBackToMachine}>
      🏭 До картки автомата
    </Button>
  )

  return (
    <Placeholder
      fullScreen
      icon="✅"
      title="Дякуємо! Адміністратор отримав повідомлення"
      description="Статус автомата оновлено"
      action={
        closesApp ? (
          <div className={styles.actions}>
            <Button stretched onClick={closeApp}>
              Закрити
            </Button>
            {/* Outside Telegram there is nothing to close — let the user go back */}
            {isMockedTelegram() && backButton}
          </div>
        ) : (
          backButton
        )
      }
    />
  )
}
