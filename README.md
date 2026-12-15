© Nydelic KlG

## Self-Hosting with Docker Compose

1. Authenticate with GitHub Container Registry **only while the repository/package is private** (skip this step once the GHCR package is public; use a classic PAT with `read:packages` while private):

   ```bash
   docker login ghcr.io -u <github-username>
   ```

2. Create a `.env` file alongside `compose.prod.yaml` with at least a generated random `JWT_SECRET` (do **not** put `$(...)` literally inside `.env` — Docker Compose does not evaluate shell subshells):

   ```bash
   echo "JWT_SECRET=$(openssl rand -hex 32)" > .env
   ```

   Optional variables you can add to `.env`:

   ```dotenv
   # Image & HTTP server
   WEALLDO_VERSION=latest
   PORT=3000
   ORIGIN=https://wealldo.example.com
   TRUST_PROXY=false
   ADMIN_PASSWORD=

   # Email (for password resets)
   SMTP_HOST=
   SMTP_PORT=1025
   SMTP_USER=
   SMTP_PASS=
   SMTP_FROM=

   # Web Push notifications (generate via: pnpx web-push generate-vapid-keys)
   PUBLIC_VAPID_KEY=disabled
   VAPID_CONTACT_EMAIL=
   VAPID_PRIVATE_KEY=
   ```

3. Start Wealldo and PostgreSQL (migrations run automatically on startup, and HTTP + WebSocket traffic share port `3000`):

   ```bash
   docker compose -f compose.prod.yaml up -d
   ```
