# Mã của gói npm chỉ chạy trong container. Không gói nào cần script cài đặt để ứng dụng này hoạt động.
FROM node:22 AS deps
WORKDIR /app
ENV NUXT_TELEMETRY_DISABLED=1 npm_config_update_notifier=false
COPY package.json package-lock.json ./
COPY apps/web/package.json apps/web/
COPY apps/api/package.json apps/api/
COPY packages/rules/package.json packages/rules/
COPY e2e/package.json e2e/
RUN npm ci --ignore-scripts --no-audit --no-fund -w apps/web -w apps/api -w packages/rules --include-workspace-root && npm cache clean --force

FROM deps AS api
COPY packages packages
COPY apps/api apps/api
RUN npm run build -w apps/api
ENV NODE_ENV=production
CMD ["node", "apps/api/dist/main.js"]

FROM deps AS site
COPY packages packages
COPY apps/web apps/web
RUN npm run build -w apps/web

FROM node:22-alpine AS web
WORKDIR /app
COPY --from=site /app/apps/web/.output .output
ENV NODE_ENV=production PORT=3000
USER node
CMD ["node", ".output/server/index.mjs"]
