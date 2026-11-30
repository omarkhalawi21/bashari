import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import { existsSync, readdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))

/**
 * Brand assets are optional and dropped in by the owner:
 *   public/fonts/   Hacen Tunisia (Arabic) and Apotek Black (English display)
 *   public/brand/logo.svg
 * This plugin looks for them at build/dev start and only emits @font-face rules
 * for files that exist, so missing fonts never cause 404s.
 */
function brandAssets(): Plugin {
  const VIRTUAL = 'virtual:brand-fonts.css'
  const RESOLVED = '\0' + VIRTUAL
  const fontsDir = resolve(__dirname, 'public/fonts')
  const families: { family: string; match: RegExp }[] = [
    { family: 'Hacen Tunisia', match: /hacen.*tunisia/i },
    { family: 'Apotek Black', match: /apotek/i },
  ]
  const formatOf = (f: string) =>
    f.endsWith('.woff2') ? 'woff2' : f.endsWith('.woff') ? 'woff' : f.endsWith('.otf') ? 'opentype' : 'truetype'
  const rank = (f: string) => ['.woff2', '.woff', '.otf', '.ttf'].findIndex((e) => f.toLowerCase().endsWith(e))

  return {
    name: 'hassad-brand-assets',
    resolveId(id) {
      if (id === VIRTUAL) return RESOLVED
    },
    load(id) {
      if (id !== RESOLVED) return
      const files = existsSync(fontsDir) ? readdirSync(fontsDir).filter((f) => rank(f) >= 0) : []
      return families
        .map(({ family, match }) => {
          const hits = files.filter((f) => match.test(f)).sort((a, b) => rank(a) - rank(b))
          if (!hits.length) return ''
          const src = hits.map((f) => `url('/fonts/${encodeURIComponent(f)}') format('${formatOf(f)}')`).join(', ')
          return `@font-face{font-family:'${family}';src:${src};font-display:swap;font-weight:100 900;}`
        })
        .join('\n')
    },
    config() {
      return { define: { __HAS_LOGO__: JSON.stringify(existsSync(resolve(__dirname, 'public/brand/logo.svg'))) } }
    },
  }
}

export default defineConfig({
  plugins: [
    brandAssets(),
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/*.png', 'brand/*.svg', 'fonts/*'],
      manifest: {
        name: 'Hassad Coffee Roastery Menu',
        short_name: 'حصاد',
        lang: 'ar',
        dir: 'rtl',
        start_url: '/',
        scope: '/',
        display: 'fullscreen',
        display_override: ['fullscreen', 'standalone'],
        orientation: 'landscape',
        background_color: '#FAFBED',
        theme_color: '#9D2A33',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icons/icon-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,woff2,png,svg,webp}'],
        globIgnores: ['**/*.wasm'],
        navigateFallback: '/index.html',
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        runtimeCaching: [
          {
            // Drink photos from Supabase Storage: keep them so the menu still has
            // pictures when the café wifi drops.
            urlPattern: ({ url }) => url.pathname.includes('/storage/v1/object/public/'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'menu-photos',
              expiration: { maxEntries: 400, maxAgeSeconds: 60 * 60 * 24 * 90 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
  optimizeDeps: { exclude: ['@jsquash/webp'] },
  server: { port: 5173 },
})
