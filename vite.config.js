import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Configuration de fabrication du site. Vercel détecte Vite tout seul :
// rien à changer ici pour le MVP.
export default defineConfig({
  plugins: [react()],
})
