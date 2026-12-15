# syntax=docker/dockerfile:1

FROM node:24-slim AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0
WORKDIR /app
RUN npm install -g corepack@latest && corepack enable

FROM base AS deps
ARG TARGETARCH
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
COPY app/package.json ./app/package.json
COPY server/package.json ./server/package.json
COPY shared/package.json ./shared/package.json
COPY nufs-*.tgz ./
RUN --mount=type=cache,id=pnpm-${TARGETARCH},target=/pnpm/store,sharing=locked pnpm install --frozen-lockfile --store-dir /pnpm/store

FROM deps AS build
COPY app ./app
COPY server ./server
COPY shared ./shared
RUN pnpm --filter @wealldo/app prepare && pnpm --filter @wealldo/app build && pnpm --filter @wealldo/server build

FROM base AS prod-deps
ARG TARGETARCH
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
COPY app/package.json ./app/package.json
COPY server/package.json ./server/package.json
COPY shared/package.json ./shared/package.json
COPY nufs-*.tgz ./
RUN --mount=type=cache,id=pnpm-${TARGETARCH},target=/pnpm/store,sharing=locked pnpm install --prod --frozen-lockfile --ignore-scripts --store-dir /pnpm/store

FROM node:24-slim AS runtime
ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=3000
ENV SERVER_HOST=127.0.0.1
ENV SERVER_PORT=3033
WORKDIR /app

COPY --from=prod-deps --chown=node:node /app/package.json ./package.json
COPY --from=prod-deps --chown=node:node /app/node_modules ./node_modules
COPY --from=prod-deps --chown=node:node /app/app/package.json ./app/package.json
COPY --from=prod-deps --chown=node:node /app/app/node_modules ./app/node_modules
COPY --from=prod-deps --chown=node:node /app/server/package.json ./server/package.json
COPY --from=prod-deps --chown=node:node /app/server/node_modules ./server/node_modules
COPY --from=prod-deps --chown=node:node /app/shared/package.json ./shared/package.json
COPY --from=prod-deps --chown=node:node /app/shared/node_modules ./shared/node_modules

COPY --from=build --chown=node:node /app/app/build ./app/build
COPY --from=build --chown=node:node /app/server/dist ./server/dist
COPY --from=build --chown=node:node /app/server/.config/migrations ./server/.config/migrations
COPY --chown=node:node docker/entrypoint.mjs ./docker/entrypoint.mjs

USER node
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
	CMD ["node", "-e", "fetch('http://127.0.0.1:' + (process.env.PORT || 3000) + '/healthz').then((r) => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"]

CMD ["node", "docker/entrypoint.mjs"]
