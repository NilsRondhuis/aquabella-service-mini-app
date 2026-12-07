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
      // For a tunnel (ngrok / cloudflared) to the dev server
      allowedHosts: true,
      // In dev the frontend calls /api relative to itself — no CORS, and it works through the same tunnel
      proxy: {
        '/api': env.VITE_PROXY_TARGET || 'http://localhost:3000',
      },
    },
  }
})
