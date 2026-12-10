import process from 'node:process'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Only these variables are passed to the website (they end up in public browser code).
// Never add secret keys here, e.g. SUPABASE_SERVICE_ROLE_KEY.
const PUBLIC_ENV = ['SUPABASE_URL', 'SUPABASE_ANON_KEY', 'WHATSAPP_NUMBER']

export default defineConfig(({ mode }) => {
  // Reads .env files and the host's environment variables (e.g. Vercel).
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [react(), tailwindcss()],
    define: Object.fromEntries(
      PUBLIC_ENV.map((key) => [`import.meta.env.${key}`, JSON.stringify(env[key] ?? '')])
    ),
  }
})
