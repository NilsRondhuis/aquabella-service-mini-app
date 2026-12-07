import { useCallback, useEffect, useRef } from 'react'
import { useBlocker } from 'react-router'
import { confirmPopup, setClosingConfirmation } from '../lib/telegram'

/**
 * Confirmation when leaving a form with unsaved changes (spec §7).
 * @returns allowLeave — call it before navigating after a successful save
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

  // Closing the whole app with the Telegram close button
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
