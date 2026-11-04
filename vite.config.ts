import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd())

  return {
    plugins: [
      react(),
      babel({ presets: [reactCompilerPreset()] }),
    ],
    server: {
      // Для тунелю (ngrok / cloudflared) до dev-сервера
      allowedHosts: true,
      // У dev фронт ходить на /api відносно себе — без CORS і з тим самим тунелем
      proxy: {
        '/api': env.VITE_PROXY_TARGET || 'http://localhost:3000',
      },
    },
  }
})
