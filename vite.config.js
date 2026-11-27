import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'


// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        // Firebase is large and independent of React: give it its own cached chunk.
        // (Splitting React-based libraries apart from React breaks load order.)
        manualChunks(id) {
          if (id.includes('node_modules') && /[\\/]@?firebase[\\/]/.test(id)) return 'firebase'
        },
      },
    },
  },
})
