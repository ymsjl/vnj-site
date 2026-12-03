// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import { intlayer } from 'astro-intlayer';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://www.vnj.jp',
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [
    intlayer(),
    sitemap({
      filter: (page) => !page.includes('/404'),
      i18n: {
        defaultLocale: 'ja',
        locales: { ja: 'ja', en: 'en', zh: 'zh-Hant' },
      },
    }),
  ],
  fonts: [
    {
      provider: fontProviders.google(),
      name: 'Schibsted Grotesk',
      cssVariable: '--font-schibsted',
      weights: [400, 500, 600, 700],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['system-ui', 'sans-serif'],
    },
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
