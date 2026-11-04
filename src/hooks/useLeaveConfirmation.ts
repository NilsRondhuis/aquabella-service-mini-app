import { useCallback, useEffect, useRef } from 'react'
import { useBlocker } from 'react-router'
import { confirmPopup, setClosingConfirmation } from '../lib/telegram'

/**
 * Підтвердження при виході з форми з незбереженими змінами (§7 ТЗ).
 * @returns allowLeave — викликати перед переходом після успішного збереження
 */
export const useLeaveConfirmation = (isDirty: boolean) => {
  const allowedRef = useRef(false)
  const blocker = useBlocker(useCallback(() => isDirty && !allowedRef.current, [isDirty]))

  useEffect(() => {
    if (blocker.state !== 'blocked') return

    confirmPopup({
      title: 'Незбережені зміни',
      message: 'Вийти без збереження? Введені дані буде втрачено',
      confirmText: 'Вийти',
      destructive: true,
    }).then((confirmed) => (confirmed ? blocker.proceed() : blocker.reset()))
  }, [blocker])

  // Закриття всього застосунку хрестиком Telegram
  useEffect(() => {
    setClosingConfirmation(isDirty)
    return () => {
      setClosingConfirmation(false)
    }
  }, [isDirty])

  return useCallback(() => {
    allowedRef.current = true
    setClosingConfirmation(false)
  }, [])
}
