import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://tomiweb.pro',
  trailingSlash: 'always',
  outDir: './site',
  publicDir: './static',
});
