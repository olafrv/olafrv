import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vuetify from 'vite-plugin-vuetify'
import { fileURLToPath } from 'url'
import { readFileSync } from 'fs'

const SITE_URL = 'https://olafrv.com'

// Emits dist/sitemap.xml at build time: the home page, the article list and
// one entry per article in public/blog/articles.json.
function sitemap() {
  return {
    name: 'olafrv-sitemap',
    apply: 'build',
    generateBundle() {
      const articlesFile = fileURLToPath(new URL('./public/blog/articles.json', import.meta.url))
      const articles = JSON.parse(readFileSync(articlesFile, 'utf8'))
      const paths = ['/', '/articles', ...articles.map((a) => `/article?id=${a.id}`)]
      const urls = paths.map((p) => `  <url><loc>${SITE_URL}${p}</loc></url>`).join('\n')
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
      })
    },
  }
}

export default defineConfig({
  base: "/",
  plugins: [
    vue(),
    vuetify(),
    sitemap(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  optimizeDeps: {
    exclude: ['@splinetool/runtime'],
    force: true,
  },
  build: {
    chunkSizeWarningLimit: "2000kB",
    rollupOptions: {
      output: {
        manualChunks: {
          axios: ['axios'],
          splinetool: ['@splinetool/runtime']
        }
      },
      external: []
    }
  }
})