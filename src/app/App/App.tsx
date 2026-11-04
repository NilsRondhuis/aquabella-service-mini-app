import { QueryClientProvider } from '@tanstack/react-query'
import { queryClient } from '../../api/queryClient'
import { AppRouter } from '../AppRouter'
import { AuthGate } from '../AuthGate'
import type { AppProps } from './App.types'

export const App = ({ isTelegram }: AppProps) => (
  <QueryClientProvider client={queryClient}>
    <AuthGate isTelegram={isTelegram}>
      <AppRouter />
    </AuthGate>
  </QueryClientProvider>
)
