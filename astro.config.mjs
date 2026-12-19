import studyking from './tools/studyking.mjs';
import { defineConfig } from 'astro/config';

export default defineConfig({
  integrations: [studyking()],
  site: 'https://tomiweb.pro',
  trailingSlash: 'always',
  outDir: './site',
  publicDir: './static',
});
