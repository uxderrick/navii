# syntax=docker/dockerfile:1.7
#
# Multi-stage build for @usenavii/api.
# Stage 1: install workspace deps + build core/api.
# Stage 2: copy only prod artifacts into a slim runtime.

FROM node:24.24.0-bookworm-slim AS node-base
FROM node-base AS build
ENV PNPM_HOME=/pnpm PATH=/pnpm:$PATH
RUN npm install --global pnpm@12.31.0

WORKDIR /repo

# Copy workspace manifests first for better layer caching
COPY pnpm-workspace.yaml package.json pnpm-lock.yaml tsconfig.base.json ./
COPY packages/core/package.json packages/core/
COPY packages/react/package.json packages/react/
COPY packages/vue/package.json packages/vue/
COPY packages/api/package.json packages/api/

RUN pnpm install --filter @usenavii/api... --frozen-lockfile

# Now copy sources
COPY packages/core packages/core
COPY packages/react packages/react
COPY packages/vue packages/vue
COPY packages/api packages/api

RUN pnpm --filter @usenavii/core run build \
 && pnpm --filter @usenavii/react run build \
 && pnpm --filter @usenavii/vue run build \
 && pnpm --filter @usenavii/api run build

# Produce a deployable bundle directory
RUN pnpm deploy --filter=@usenavii/api --prod /out

# --- runtime image -----------------------------------------------------------
FROM debian:bookworm-slim AS runtime
ENV NODE_ENV=production \
    PORT=8787 \
    HOST=0.0.0.0 \
    TRUST_PROXY=1

# Keep the Node image's UID/GID and libc, without shipping its package managers.
RUN apt-get update \
 && apt-get upgrade -y \
 && apt-get install -y --no-install-recommends libstdc++6 fonts-dejavu-core ca-certificates \
 && rm -rf /var/lib/apt/lists/* \
 && groupadd --gid 1000 node \
 && useradd --uid 1000 --gid node --create-home node
COPY --from=node-base /usr/local/bin/node /usr/local/bin/node

WORKDIR /app
COPY --from=build /out /app
COPY packages/api/public /app/public
# /blog renders directly from CHANGELOG.md at request time. dist/blog.js looks
# for the file at ../CHANGELOG.md relative to itself, so place it at /app/.
COPY CHANGELOG.md /app/CHANGELOG.md

# Drop privileges
USER node

EXPOSE 8787

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+process.env.PORT+'/healthz').then(r=>{if(!r.ok)process.exit(1)}).catch(()=>process.exit(1))"

CMD ["node", "dist/server.js"]
