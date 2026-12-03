// @ts-check
import { defineConfig } from 'astro/config';

import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://www.whiskyfest.nl',
  integrations: [sitemap()],
  server: {
    port: 4331
  }
});