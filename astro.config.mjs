import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://sicotechnologies.com',
  output: 'static',
  build: {
    format: 'directory',
  },
});
