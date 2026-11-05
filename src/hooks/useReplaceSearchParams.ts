import { useCallback } from 'react'
import { useSearchParams, type SetURLSearchParams } from 'react-router'
import { createLocationState } from '../lib/navigationState'
import { useIsInitialScreen } from './useBackButton'

type SearchParamsInit = Parameters<SetURLSearchParams>[0]

/**
 * Параметри адреси (вкладка, місяць) без нового кроку в історії.
 * replace міняє key запису — зберігаємо позначку першого екрана, інакше BackButton
 * після перемикання вкладки не закриє застосунок, а піде «назад» у порожнечу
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
