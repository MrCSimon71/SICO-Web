/// <reference types="astro/client" />

declare const __APP_VERSION__: string | null;

interface ImportMetaEnv {
  readonly PUBLIC_TURNSTILE_SITE_KEY?: string;
  readonly PUBLIC_GA_MEASUREMENT_ID?: string;
  readonly PUSHOVER_TOKEN?: string;
  readonly PUSHOVER_USER?: string;
}
