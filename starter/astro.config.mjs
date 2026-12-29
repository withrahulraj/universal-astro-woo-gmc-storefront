import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import tailwindcss from '@tailwindcss/vite';
import store from './store.config.json' with { type: 'json' };

export default defineConfig({
  site: store.siteUrl,
  output: 'server',
  adapter: cloudflare({ imageService: 'passthrough' }),
  session: false,
  trailingSlash: 'ignore',
  vite: { plugins: [tailwindcss()] },
});
