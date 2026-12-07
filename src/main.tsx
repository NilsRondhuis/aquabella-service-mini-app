import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app/App'
import { initTelegram } from './lib/telegram'
import './styles/global.scss'

const safeInitTelegram = async () => {
  try {
    return await initTelegram()
  } catch (error) {
    // Broken launch params — show "Open via the bot" instead of a blank screen
    console.error('Telegram SDK init failed', error)
    return false
  }
}

const bootstrap = async () => {
  const isTelegram = await safeInitTelegram()

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App isTelegram={isTelegram} />
    </StrictMode>,
  )
}

bootstrap()
