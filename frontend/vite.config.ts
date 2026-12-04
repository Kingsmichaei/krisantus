import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { resolveSiteUrl } from './scripts/site-url.mjs'

export default defineConfig(({ mode }) => {
  const env = { ...process.env, ...loadEnv(mode, process.cwd(), 'VITE_') }
  const siteUrl = resolveSiteUrl(env)

  if (mode === 'production' && !siteUrl) {
    console.warn(
      '\n[seo] VITE_SITE_URL is not set: canonical URLs, Open Graph URLs and the sitemap ' +
        'will be incomplete. Set it to your live domain, e.g. https://www.example.com\n',
    )
  }

  return {
    plugins: [react(), tailwindcss()],
    define: { __SITE_URL__: JSON.stringify(siteUrl) },
    build: { target: 'es2022' },
  }
})
