FROM node:22-slim AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN npm install -g pnpm@9.0.0

FROM base AS pruner
WORKDIR /app
RUN npm install -g turbo@2.9.16
COPY . .
RUN turbo prune http-backend --docker

FROM base AS builder
WORKDIR /app
RUN apt-get update \
  && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*
COPY --from=pruner /app/out/json/ .
RUN pnpm install --frozen-lockfile
COPY --from=pruner /app/out/full/ .
RUN pnpm --filter @repo/db db:generate
RUN pnpm turbo run build --filter=http-backend...

FROM node:22-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=4001
RUN apt-get update \
  && apt-get install -y --no-install-recommends openssl ca-certificates curl \
  && rm -rf /var/lib/apt/lists/*

RUN rm -rf /usr/local/lib/node_modules/npm \
  /usr/local/lib/node_modules/corepack \
  /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack \
  /opt/yarn* /usr/local/bin/yarn /usr/local/bin/yarnpkg  
COPY --from=builder --chown=node:node /app/package.json ./package.json
COPY --from=builder --chown=node:node /app/node_modules ./node_modules
COPY --from=builder --chown=node:node /app/packages/db/package.json ./packages/db/package.json
COPY --from=builder --chown=node:node /app/packages/db/dist ./packages/db/dist
COPY --from=builder --chown=node:node /app/packages/db/node_modules ./packages/db/node_modules
COPY --from=builder --chown=node:node /app/packages/common/package.json ./packages/common/package.json
COPY --from=builder --chown=node:node /app/packages/common/dist ./packages/common/dist
COPY --from=builder --chown=node:node /app/packages/common/node_modules ./packages/common/node_modules
COPY --from=builder --chown=node:node /app/packages/backend-common/package.json ./packages/backend-common/package.json
COPY --from=builder --chown=node:node /app/packages/backend-common/dist ./packages/backend-common/dist
COPY --from=builder --chown=node:node /app/packages/backend-common/node_modules ./packages/backend-common/node_modules
COPY --from=builder --chown=node:node /app/apps/http-backend/package.json ./apps/http-backend/package.json
COPY --from=builder --chown=node:node /app/apps/http-backend/dist ./apps/http-backend/dist
COPY --from=builder --chown=node:node /app/apps/http-backend/node_modules ./apps/http-backend/node_modules

USER node
EXPOSE 4001
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD curl -f http://localhost:4001/healthz || exit 1
CMD ["node", "apps/http-backend/dist/server.js"]