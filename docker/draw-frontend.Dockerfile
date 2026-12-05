FROM node:22-alpine AS base
RUN apk add --no-cache libc6-compat
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN npm install -g pnpm@9.0.0

FROM base AS pruner
WORKDIR /app
RUN npm install -g turbo@2.9.16
COPY . .
RUN turbo prune draw-frontend --docker

FROM base AS builder
WORKDIR /app
COPY --from=pruner /app/out/json/ .
RUN pnpm install --frozen-lockfile
COPY --from=pruner /app/out/full/ .

ARG NEXT_PUBLIC_HTTP_BACKEND=http://localhost:4001
ARG NEXT_PUBLIC_WS_URL=ws://localhost:8080
ENV NEXT_PUBLIC_HTTP_BACKEND=$NEXT_PUBLIC_HTTP_BACKEND
ENV NEXT_PUBLIC_WS_URL=$NEXT_PUBLIC_WS_URL
ENV NEXT_TELEMETRY_DISABLED=1

RUN pnpm turbo run build --filter=draw-frontend...

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV HOSTNAME="0.0.0.0"
ENV PORT=3001

RUN addgroup --system --gid 1001 nodejs \
  && adduser --system --uid 1001 nextjs

RUN rm -rf /usr/local/lib/node_modules/npm \
  /usr/local/lib/node_modules/corepack \
  /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack \
  /opt/yarn* /usr/local/bin/yarn /usr/local/bin/yarnpkg  
COPY --from=builder --chown=nextjs:nodejs /app/apps/draw-frontend/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/apps/draw-frontend/.next/static ./apps/draw-frontend/.next/static
# Uncomment if you add a public/ folder to apps/draw-frontend:
# COPY --from=builder --chown=nextjs:nodejs /app/apps/draw-frontend/public ./apps/draw-frontend/public

USER nextjs
EXPOSE 3001
CMD ["node", "apps/draw-frontend/server.js"]