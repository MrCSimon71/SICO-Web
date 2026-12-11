# SICO Technologies website

Astro static site for SICO Technologies with a Cloudflare Pages Function for
contact inquiries.

## Local development

```sh
npm install
npm run dev
```

To run the site with the local Pages Function and its explicit localhost-only
mock delivery mode:

```sh
npm run dev:pages
```

The Pages preview builds the site and serves it through Wrangler. Mock mode
validates and accepts a local inquiry but does not send email. The normal Astro
development server does not run Cloudflare Pages Functions.

## Validation

```sh
npm test
npm run build
```

The build produces the static site in `dist/`; Cloudflare Pages Functions are
in `functions/`.

Production Cloudflare builds display a version containing the build date in
Pacific time and the first seven characters of the commit SHA, when available.

## Contact service configuration

The existing Cloudflare Pages project is `sico-web`; its production domain,
automatic `master` deployments, and `www` redirect are configured in Cloudflare.
Use these exact production variable names:

- `PUBLIC_TURNSTILE_SITE_KEY` is consumed during the static build.
- `TURNSTILE_SECRET_KEY` and `RESEND_API_KEY` are consumed by the Pages Function.

Keep production values in Cloudflare and do not add them to the repository.
`MOCK_CONTACT_DELIVERY` is only for local Pages preview and must not be enabled
in production. The sample values in `.env.example` are intentionally empty.
Do not recreate the existing Cloudflare resources or change DNS records. A
production deployment and real mailbox-delivery test have not been performed
from this checkout.
