import { defineConfig, loadEnv } from 'vite'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const appUrl = env.VITE_APP_URL || 'https://your-domain.com'

  return {
  plugins: [
    // The React and Tailwind plugins are both required for Make, even if
    // Tailwind is not being actively used – do not remove them
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      // Alias @ to the src directory
      '@': path.resolve(__dirname, './src'),
    },
  },

  // File types to support raw imports. Never add .css, .tsx, or .ts files to this.
  assetsInclude: ['**/*.svg', '**/*.csv'],

  // Replace %VITE_APP_URL% in HTML with env value (Vite 4.2+ supports %VAR% but needs var defined)
  define: {
    __APP_URL__: JSON.stringify(appUrl),
  },
  transformIndexHtml: {
    order: 'pre',
    handler(html) {
      return html.replace(/%VITE_APP_URL%/g, appUrl)
    },
  },
}})
