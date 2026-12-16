import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'firebase-firestore',
              test: /node_modules[\\/]@firebase[\\/]firestore/,
              priority: 40,
            },
            {
              name: 'firebase-auth',
              test: /node_modules[\\/]@firebase[\\/]auth/,
              priority: 40,
            },
            {
              name: 'firebase-services',
              test: /node_modules[\\/]@firebase[\\/](?:functions|storage)[\\/]/,
              priority: 40,
            },
            {
              name: 'firebase-core',
              test: /node_modules[\\/](?:@firebase|firebase)[\\/]/,
              priority: 30,
            },
            {
              name: 'react-core',
              test: /node_modules[\\/](?:react|react-dom|react-router-dom|scheduler)[\\/]/,
              priority: 20,
            },
            {
              name: 'ui-core',
              test: /node_modules[\\/](?:lucide-react|zustand|react-hot-toast|react-helmet-async)[\\/]/,
              priority: 10,
            },
          ],
        },
      },
    },
  },
})
