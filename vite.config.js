import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vuetify from 'vite-plugin-vuetify'
import { fileURLToPath } from 'url'
import { readFileSync } from 'fs'
import site from './site.config.js'

const escapeHtml = (text) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

// Everything the build derives from site.config.js:
// - %SITE_NAME% / %SITE_DESCRIPTION% / %SITE_URL% in index.html and 404.html;
// - dist/robots.txt;
// - dist/sitemap.xml: home, article list, and one entry per article in
//   public/blog/articles.json.
function siteFiles() {
  return {
    name: 'olafrv-site-files',
    transformIndexHtml: {
      // Before Vite's own %ENV% replacement, which would warn about these.
      order: 'pre',
      handler(html) {
        return html
          .replaceAll('%SITE_NAME%', escapeHtml(site.name))
          .replaceAll('%SITE_DESCRIPTION%', escapeHtml(site.description))
          .replaceAll('%SITE_URL%', escapeHtml(site.url))
      },
    },
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`,
      })

      const articlesFile = fileURLToPath(new URL('./public/blog/articles.json', import.meta.url))
      const articles = JSON.parse(readFileSync(articlesFile, 'utf8'))
      const paths = ['/', '/articles', ...articles.map((a) => `/article?id=${a.id}`)]
      const urls = paths.map((p) => `  <url><loc>${site.url}${p}</loc></url>`).join('\n')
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
    siteFiles(),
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
      // 404.html is a build entry (not in public/) so its %SITE_NAME% gets filled.
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        notFound: fileURLToPath(new URL('./404.html', import.meta.url)),
      },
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