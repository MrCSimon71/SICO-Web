/// <reference types="astro/client" />

declare const __APP_VERSION__: string | null;

interface ImportMetaEnv {
  readonly PUBLIC_TURNSTILE_SITE_KEY?: string;
}
