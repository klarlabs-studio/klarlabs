# Build context: monorepo root
# docker build -f apps/klarlabs.de/Dockerfile .
FROM node:22-alpine AS build
RUN corepack enable
WORKDIR /app
COPY pnpm-workspace.yaml package.json pnpm-lock.yaml ./
COPY packages/ui/package.json packages/ui/
COPY apps/klarlabs.de/package.json apps/klarlabs.de/
RUN pnpm install --frozen-lockfile
COPY . .
# Prove the temporary SVGO major-dependency override against the actual
# Linux Node22 build runtime before creating any production artifact.
RUN node -e 'const [major, minor] = process.versions.node.split(".").map(Number); if (major !== 22 || minor < 12) throw new Error("SVGO compatibility requires Node22 >=22.12"); console.log("SVGO runtime:", process.version)' \
    && node scripts/ci/svgo-compat.mjs \
    && pnpm build

FROM nginxinc/nginx-unprivileged:1.27-alpine
COPY apps/klarlabs.de/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/apps/klarlabs.de/dist /usr/share/nginx/html
EXPOSE 8080
