import { defineConfig } from 'astro/config';
import { loadEnv } from 'vite';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  site: 'https://sicotechnologies.com',
  output: 'static',
  server: { port: 5288 },
  vite: {
    server: { strictPort: true },
    define: {
      __APP_VERSION__: JSON.stringify(null),
    },
  },
  build: {
    format: 'directory',
  },
  integrations: [{
    name: 'website-configuration',
    hooks: {
      'astro:config:setup': ({ command, updateConfig }) => {
        if (command !== 'dev' && command !== 'build') return;
        const mode = command === 'dev' ? 'development' : 'production';
        const env = loadEnv(mode, fileURLToPath(new URL('.', import.meta.url)), 'PUBLIC_');

        function getCloudflareProdVersion() {
          const isCloudflareCI = process.env.CF_PAGES === '1' || process.env.WORKERS_CI === '1';
          const isProdEnv = (env.PUBLIC_WEBSITE_ENVIRONMENT || process.env.PUBLIC_WEBSITE_ENVIRONMENT) === 'production';

          if (command !== 'build' || !isCloudflareCI || !isProdEnv) return null;

          const fullSha = process.env.CF_PAGES_COMMIT_SHA || process.env.WORKERS_CI_COMMIT_SHA || '';
          const shortSha = fullSha.slice(0, 7);
          const dateParts = new Intl.DateTimeFormat('en-US', {
            timeZone: 'America/Los_Angeles',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
          }).formatToParts(new Date());
          const buildDate = ['year', 'month', 'day']
            .map((type) => dateParts.find((part) => part.type === type).value)
            .join('.');

          return shortSha ? `${buildDate}-${shortSha}` : buildDate;
        }

        updateConfig({
          vite: {
            define: {
              __APP_VERSION__: JSON.stringify(getCloudflareProdVersion()),
            }
          }
        });

        if (command !== 'dev') return;
      },
    },
  }]
});
