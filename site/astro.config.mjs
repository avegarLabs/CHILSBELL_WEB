import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://chilsbel.pages.dev',
  integrations: [sitemap()],
  build: { inlineStylesheets: 'always' },
});
