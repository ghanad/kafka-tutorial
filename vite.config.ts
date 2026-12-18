import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  base: '/',
  plugins: [react()],
  build: {
    // Keep built files under a versioned assets path so a fresh deployment
    // never reuses a cached 404 from an earlier asset URL.
    assetsDir: 'assets/v2',
  },
})
