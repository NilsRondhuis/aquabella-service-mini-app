import { useCallback } from 'react'
import { useSearchParams, type SetURLSearchParams } from 'react-router'
import { createLocationState } from '../lib/navigationState'
import { useIsInitialScreen } from './useBackButton'

type SearchParamsInit = Parameters<SetURLSearchParams>[0]

/**
 * URL params (tab, month) without a new history entry.
 * replace changes the entry key — keep the first-screen marker, otherwise BackButton
 * after switching tabs will not close the app and will navigate "back" into nothing
 */
export const useReplaceSearchParams = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const isInitialScreen = useIsInitialScreen()

  const replaceSearchParams = useCallback(
    (next: SearchParamsInit) =>
      setSearchParams(next, { replace: true, state: createLocationState({ entry: isInitialScreen }) }),
    [setSearchParams, isInitialScreen],
  )

  return [searchParams, replaceSearchParams] as const
}
