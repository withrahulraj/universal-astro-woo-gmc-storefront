import { defineConfig } from 'cf/config';

export default defineConfig({
  worker: {
    name: 'my-storefront', // lowercase letters, numbers and dashes; change per store
    compatibilityDate: '2026-12-01',
    entrypoint: '@astrojs/cloudflare/entrypoints/server',
  },
});
