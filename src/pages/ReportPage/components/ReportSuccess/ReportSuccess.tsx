import { useEffect } from 'react'
import { useNavigate } from 'react-router'
import { Button } from '../../../../components/UI/Button'
import { Placeholder } from '../../../../components/UI/Placeholder'
import { ROUTES } from '../../../../constants/routes'
import { closeApp, isMockedTelegram } from '../../../../lib/telegram'
import styles from './ReportSuccess.module.scss'

const CLOSE_DELAY_MS = 2000

/** «Звіт надіслано ✅» і закриття mini-app через 2 с — сервісант повертається в чат (§5 ТЗ) */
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
          {/* Поза Telegram закрити нікуди — даємо повернутися */}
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
