import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vuetify from 'vite-plugin-vuetify'
import { fileURLToPath } from 'url'
import { readFileSync, mkdirSync, writeFileSync } from 'fs'
import site from './site.config.js'
import { staticHostRedirects, nginxRoutes, nginxWwwRedirect } from './build/hosting.js'

// nginx snippets go next to dist/, not in it, so the static host never serves
// them. docker/Dockerfile copies them into the nginx image.
const NGINX_DIR = fileURLToPath(new URL('./dist-nginx/', import.meta.url))

// Everything the build derives from site.config.js:
// - %SITE_NAME% / %SITE_DESCRIPTION% / %SITE_URL% in index.html and 404.html;
// - dist/robots.txt;
// - dist/sitemap.xml: home, article list, and one entry per article in
//   public/blog/articles.json;
// - the routing rules: dist/_redirects and dist-nginx/*.conf.
function siteFiles() {
  let isBuild = false
  return {
    name: 'olafrv-site-files',
    transformIndexHtml: {
      // Before Vite's own %ENV% replacement, which would warn about these.
      order: 'pre',
      handler(html) {
        return html
          .replaceAll('%SITE_NAME%', site.name)
          .replaceAll('%SITE_DESCRIPTION%', site.description)
          .replaceAll('%SITE_URL%', site.url)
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

      this.emitFile({ type: 'asset', fileName: '_redirects', source: staticHostRedirects(site) })
    },
    configResolved(config) {
      isBuild = config.command === 'build'
    },
    closeBundle() {
      if (!isBuild) return // not on `pnpm dev` shutdown
      mkdirSync(NGINX_DIR, { recursive: true })
      writeFileSync(NGINX_DIR + 'routes.conf', nginxRoutes(site))
      writeFileSync(NGINX_DIR + 'www-redirect.conf', nginxWwwRedirect(site))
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