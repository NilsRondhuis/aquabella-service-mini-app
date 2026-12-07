// App location.state. The memory router does not survive a reload, so state is only for transitions

interface AppLocationState {
  /** This screen replaced the one opened from the bot: BackButton closes the app */
  entry?: boolean
  /** Message for the next screen to show: "Task published" */
  notice?: string
}

const asAppState = (state: unknown): AppLocationState =>
  typeof state === 'object' && state !== null ? (state as AppLocationState) : {}

export const isEntryState = (state: unknown) => asAppState(state).entry === true

export const getNotice = (state: unknown) => asAppState(state).notice

/** state for navigate(..., { replace: true }) after saving a form */
export const createLocationState = ({ entry, notice }: AppLocationState): AppLocationState => ({
  ...(entry && { entry: true }),
  ...(notice && { notice }),
})
