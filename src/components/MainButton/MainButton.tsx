import {
  onMainButtonClick,
  setMainButtonParams,
  themeParamsButtonColor,
  themeParamsButtonTextColor,
  themeParamsHintColor,
  themeParamsSecondaryBackgroundColor,
} from '@telegram-apps/sdk-react'
import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { isMockedTelegram } from '../../lib/telegram'
import { Button } from '../UI/Button'
import type { MainButtonProps } from './MainButton.types'
import styles from './MainButton.module.scss'

const TelegramMainButton = ({ text, disabled = false, loading = false, onClick }: MainButtonProps) => {
  useEffect(() => {
    // Деякі клієнти не змінюють вигляд вимкненої кнопки — фарбуємо самі
    setMainButtonParams.ifAvailable({
      text,
      isVisible: true,
      isEnabled: !disabled && !loading,
      isLoaderVisible: loading,
      backgroundColor: disabled ? themeParamsSecondaryBackgroundColor() : themeParamsButtonColor(),
      textColor: disabled ? themeParamsHintColor() : themeParamsButtonTextColor(),
    })
  }, [text, disabled, loading])

  useEffect(() => {
    const [subscribed, off] = onMainButtonClick.ifAvailable(onClick)
    return subscribed ? off : undefined
  }, [onClick])

  useEffect(
    () => () => {
      setMainButtonParams.ifAvailable({ isVisible: false, isLoaderVisible: false })
    },
    [],
  )

  return null
}

// Dev поза Telegram — HTML-кнопка внизу екрана замість нативної.
// Портали: відступ — у кінець сторінки, а не посеред форми
const FallbackMainButton = ({ text, disabled, loading, onClick }: MainButtonProps) =>
  createPortal(
    <>
      <div className={styles.spacer} />
      <div className={styles.fallback}>
        <Button stretched disabled={disabled} loading={loading} onClick={onClick}>
          {text}
        </Button>
      </div>
    </>,
    document.getElementById('root') ?? document.body,
  )

/** Головна дія форми — Telegram MainButton (§7 ТЗ) */
export const MainButton = (props: MainButtonProps) =>
  isMockedTelegram() ? <FallbackMainButton {...props} /> : <TelegramMainButton {...props} />
