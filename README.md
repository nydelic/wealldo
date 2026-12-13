© Nydelic KlG

## Self-Hosting with Docker Compose

1. Authenticate with GitHub Container Registry if the repository/package is private (using a classic PAT with the `read:packages` scope):

   ```bash
   docker login ghcr.io -u <github-username>
   ```

2. Create a `.env` file alongside `compose.prod.yaml` with at least a random `JWT_SECRET`:

   ```bash
   JWT_SECRET=$(openssl rand -hex 32)
   # Optional:
   # WEALLDO_VERSION=latest
   # PORT=3000
   # ORIGIN=https://wealldo.example.com
   # ADMIN_PASSWORD=
   ```

3. Start Wealldo and PostgreSQL (migrations run automatically on startup, and HTTP + WebSocket traffic share port `3000`):

   ```bash
   docker compose -f compose.prod.yaml up -d
   ```
