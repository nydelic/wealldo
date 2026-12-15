<div align="center">
  <a href="https://wealldo.app">
    <img src="app/static/og-image.png" alt="Wealldo" width="720" />
  </a>

  <h1>Wealldo</h1>
  <p><strong>Simplify organizing your home and live together in harmony.</strong></p>
  <p>Open-source, self-hostable chore rotation, shared expense tracking, shopping lists, and digital corkboard for households &amp; roommates.</p>

  <p>
    <a href="https://github.com/nydelic/wealldo/releases/latest">
      <img src="https://img.shields.io/github/v/release/nydelic/wealldo?style=flat-square&color=9333ea" alt="Latest Release" />
    </a>
    <a href="https://github.com/nydelic/wealldo/pkgs/container/wealldo">
      <img src="https://img.shields.io/badge/ghcr.io-amd64%20%7C%20arm64-2563eb?style=flat-square&logo=docker&logoColor=white" alt="Docker multi-arch" />
    </a>
    <a href="https://github.com/nydelic/wealldo/actions/workflows/docker-build.yml">
      <img src="https://img.shields.io/github/actions/workflow/status/nydelic/wealldo/docker-build.yml?branch=main&style=flat-square&label=docker%20build" alt="Docker Build" />
    </a>
    <a href="LICENSE">
      <img src="https://img.shields.io/github/license/nydelic/wealldo?style=flat-square" alt="MIT License" />
    </a>
  </p>

  <p>
    <a href="https://wealldo.app"><strong>Try the Hosted App (wealldo.app)</strong></a>
    ·
    <a href="#features">Features</a>
    ·
    <a href="#self-hosting-with-docker-compose">Self-Hosting</a>
    ·
    <a href="#configuration">Configuration</a>
    ·
    <a href="#local-development">Development</a>
  </p>
</div>

---

## Preview

<div align="center">
  <table>
    <tr>
      <td align="center" width="33%">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset="app/static/images/showcase/chores-showcase-dark.png" />
          <source media="(prefers-color-scheme: light)" srcset="app/static/images/showcase/chores-showcase-light.png" />
          <img src="app/static/images/showcase/chores-showcase-dark.png" alt="Chore Management" width="240" />
        </picture>
        <br />
        <strong>Fair Chore Rotation</strong>
      </td>
      <td align="center" width="33%">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset="app/static/images/showcase/expenses-showcase-dark.png" />
          <source media="(prefers-color-scheme: light)" srcset="app/static/images/showcase/expenses-showcase-light.png" />
          <img src="app/static/images/showcase/expenses-showcase-dark.png" alt="Shared Finances" width="240" />
        </picture>
        <br />
        <strong>Shared Finances</strong>
      </td>
      <td align="center" width="33%">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset="app/static/images/showcase/corkboard-showcase-dark.png" />
          <source media="(prefers-color-scheme: light)" srcset="app/static/images/showcase/corkboard-showcase-light.png" />
          <img src="app/static/images/showcase/corkboard-showcase-dark.png" alt="Household Corkboard" width="240" />
        </picture>
        <br />
        <strong>Digital Corkboard</strong>
      </td>
    </tr>
  </table>
</div>

---

## Features

- **Fair Chore Management** — Recurring & one-off chores, balanced fair-rotation scheduling, points & leaderboard, completion history, and automated push reminders.
- **Shared Finances & Shopping List** — Log shared expenses with per-expense beneficiaries, automatic settlement calculations, and a collaborative real-time shopping list.
- **Digital Household Corkboard** — Pin notes, save shared links, and keep household announcements in one place.
- **Real-Time & Mobile-First PWA** — Instant WebSocket sync across all devices, installable PWA with Web Push notifications, light/dark mode, and 8-character household invite links.
- **Turnkey Self-Hosting** — Single multi-arch Docker image (`linux/amd64` and `linux/arm64`), single port (`3000` for both HTTP and WebSockets), automatic PostgreSQL migrations on startup, built-in `/healthz` check, and no telemetry enabled by default.

---

## Self-Hosting with Docker Compose

Public multi-arch container images are published to GitHub Container Registry at **`ghcr.io/nydelic/wealldo`** (no authentication required).

1. Download [`compose.prod.yaml`](compose.prod.yaml):

   ```bash
   curl -fsSLO https://raw.githubusercontent.com/nydelic/wealldo/main/compose.prod.yaml
   ```

2. Create a `.env` file alongside `compose.prod.yaml` with a random `JWT_SECRET`:

   ```bash
   echo "JWT_SECRET=$(openssl rand -hex 32)" > .env
   ```

   > **Tip:** Do not write `$(...)` literally inside `.env` — Docker Compose does not evaluate shell subshells.

3. Start Wealldo and PostgreSQL:

   ```bash
   docker compose -f compose.prod.yaml up -d
   ```

   Wealldo runs database migrations automatically on startup and serves both HTTP and WebSocket traffic on port **`3000`** (`http://localhost:3000`).

### Running Behind a Reverse Proxy (Traefik, Dokploy, Caddy, Nginx)

- Set `ORIGIN=https://wealldo.example.com` in `.env` so HTTPS cookies, CSRF origin checks, and password-reset links use your public URL.
- Forward both HTTP and WebSocket upgrades (`Upgrade` / `Connection: upgrade`) to container port **`3000`**.
- If your reverse proxy shares a Docker network with the container, you can remove `ports:` from `compose.prod.yaml` so nothing is exposed directly on the host.
- Health check endpoint: `GET /healthz` → `200 {"status":"ok"}`.

---

## Configuration

All runtime settings are configured via environment variables (all optional except `DATABASE_URL` and `JWT_SECRET`):

### Core & Reverse Proxy

| Variable          | Default            | Description                                                                                         |
| ----------------- | ------------------ | --------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`    | _(set by compose)_ | PostgreSQL connection string.                                                                       |
| `JWT_SECRET`      | **Required**       | Secret used to sign auth & WebSocket JWTs (e.g. `openssl rand -hex 32`).                            |
| `WEALLDO_VERSION` | `latest`           | Docker image tag used by `compose.prod.yaml` (e.g. `0.1.0`, `0.1`, `latest`).                       |
| `PORT`            | `3000`             | Port for HTTP + WebSocket traffic.                                                                  |
| `ORIGIN`          | _(empty)_          | Public URL (e.g. `https://wealldo.example.com`). Strongly recommended behind HTTPS reverse proxies. |
| `TRUST_PROXY`     | `false`            | Set `true` only if behind a trusted reverse proxy without a single fixed `ORIGIN`.                  |
| `ADMIN_PASSWORD`  | _(disabled)_       | Password for `/admin/login`. Leave empty to disable the admin dashboard.                            |
| `SKIP_MIGRATIONS` | `false`            | Set `true` to skip automatic migrations on container startup.                                       |

### Email (Password Resets)

| Variable    | Default     | Description                                                                                |
| ----------- | ----------- | ------------------------------------------------------------------------------------------ |
| `SMTP_HOST` | `localhost` | SMTP server hostname.                                                                      |
| `SMTP_PORT` | `1025`      | SMTP port (`465` automatically enables implicit TLS).                                      |
| `SMTP_USER` | _(empty)_   | SMTP username.                                                                             |
| `SMTP_PASS` | _(empty)_   | SMTP password.                                                                             |
| `SMTP_FROM` | _(derived)_ | Explicit `From` address (e.g. `noreply@example.com` or `"Wealldo" <noreply@example.com>`). |

### Web Push Notifications

Generate a VAPID keypair once via `pnpx web-push generate-vapid-keys`:

| Variable              | Default    | Description                                                       |
| --------------------- | ---------- | ----------------------------------------------------------------- |
| `PUBLIC_VAPID_KEY`    | `disabled` | Public VAPID key (set to `disabled` to hide push prompts).        |
| `VAPID_PRIVATE_KEY`   | _(empty)_  | Private VAPID key.                                                |
| `VAPID_CONTACT_EMAIL` | _(empty)_  | Contact email sent with push requests (e.g. `admin@example.com`). |

### Optional Public Instance / Legal / Analytics

| Variable                    | Default            | Description                                                             |
| --------------------------- | ------------------ | ----------------------------------------------------------------------- |
| `PUBLIC_APP_URL`            | _(request origin)_ | Canonical base URL for Open Graph / Twitter meta tags.                  |
| `PUBLIC_UMAMI_SCRIPT_URL`   | _(disabled)_       | Optional Umami analytics script URL.                                    |
| `PUBLIC_UMAMI_WEBSITE_ID`   | _(disabled)_       | Optional Umami website ID (both vars must be set to enable analytics).  |
| `PUBLIC_LEGAL_ENTITY`       | _(empty)_          | Operator/organization name shown on legal pages and footer.             |
| `PUBLIC_LEGAL_ADDRESS`      | _(empty)_          | Operator postal address for `/imprint` (supports `\n` for line breaks). |
| `PUBLIC_LEGAL_EMAIL`        | _(empty)_          | Contact email for `/imprint` and `/privacy-policy`.                     |
| `PUBLIC_LEGAL_JURISDICTION` | _(empty)_          | Governing law jurisdiction for `/terms-of-service`.                     |

---

## Architecture & Tech Stack

Wealldo is a TypeScript `pnpm` monorepo:

- **`app/`** — SvelteKit 3 + Svelte 5 frontend styled with Tailwind CSS v4 & shadcn-svelte, built with `@sveltejs/adapter-node`.
- **`server/`** — Node 24 WebSocket backend powered by `@nufs/server`, Kysely, and PostgreSQL 18, plus background chore reminder & session cleanup workers.
- **`shared/`** — Shared store schemas, Zod validators, Kysely database types, and pure state aggregators.
- **`docker/`** — Production single-container entrypoint coordinating migrations, the internal WS server (`127.0.0.1:3033`), HTTP serving, and WebSocket upgrade proxying on port `3000`.

---

## Local Development

### Prerequisites

- **Node.js** `>= 24.0.0`
- **pnpm** `>= 11.9.0` (managed via `corepack` / `packageManager`)
- **Docker** (for local PostgreSQL 18 & Mailpit)

### Setup

```bash
# 1. Install dependencies
pnpm install

# 2. Copy local environment templates
cp app/.env.example app/.env
cp server/.env.example server/.env

# 3. Start PostgreSQL + Mailpit (http://localhost:8025)
pnpm dev:db

# 4. Run app + WebSocket server together
pnpm dev
```

### Common Commands

```bash
pnpm check      # Typecheck all workspace packages
pnpm lint       # Prettier + ESLint checks
pnpm format     # Auto-format code
pnpm test       # Run unit tests (no .env file required)
pnpm test:e2e   # Run Playwright E2E tests (auto-discovers Postgres & Mailpit)
pnpm build      # Production build of app & server
```

---

## Support

If Wealldo helps keep your household running smoothly, consider supporting development:

<a href="https://buymeacoffee.com/josias_r" target="_blank">
  <img src="https://img.shields.io/badge/Buy%20Me%20a%20Coffee-FFDD00?style=for-the-badge&logo=buy-me-a-coffee&logoColor=black" alt="Buy Me a Coffee" />
</a>

## License

Released under the [MIT License](LICENSE). Made with ❤️ in Switzerland.
