# Wealldo Server

The `server` folder is a Node.js WebSocket (`ws`) server built on `@nufs/server`. It handles real-time household store synchronization, background chore reminder notifications, auth token cleanup, and database migrations.

## Scripts

```bash
# run migrations and start the server
pnpm start

# start the dev server
pnpm dev

# start the dev server with verbose debug logs
pnpm debug

# run Kysely database migrations
pnpm db:migrate
```
