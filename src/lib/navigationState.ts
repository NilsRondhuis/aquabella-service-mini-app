// location.state застосунку. Memory-router не переживає перезавантаження, тож state — лише для переходів

interface AppLocationState {
  /** Екран замінив той, на який відкрили з бота: BackButton закриває застосунок */
  entry?: boolean
  /** Повідомлення, яке покаже наступний екран: «Задачу опубліковано» */
  notice?: string
}

const asAppState = (state: unknown): AppLocationState =>
  typeof state === 'object' && state !== null ? (state as AppLocationState) : {}

export const isEntryState = (state: unknown) => asAppState(state).entry === true

export const getNotice = (state: unknown) => asAppState(state).notice

/** state для navigate(..., { replace: true }) після збереження форми */
export const createLocationState = ({ entry, notice }: AppLocationState): AppLocationState => ({
  ...(entry && { entry: true }),
  ...(notice && { notice }),
})
