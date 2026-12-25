# Mã của gói npm chỉ chạy trong container, không chạy trên máy phát triển.
FROM node:22 AS deps
WORKDIR /app
ENV PUPPETEER_SKIP_DOWNLOAD=1 npm_config_update_notifier=false
RUN apt-get update \
 && apt-get install -y --no-install-recommends chromium fonts-dejavu-core libcairo2-dev libpango1.0-dev libgif-dev \
 && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json ./
COPY apps/web/package.json apps/web/
COPY apps/admin/package.json apps/admin/
COPY apps/pos/package.json apps/pos/
COPY services/api/package.json services/api/
COPY services/worker/package.json services/worker/
COPY packages/shared/package.json packages/shared/
COPY e2e/package.json e2e/
RUN npm ci --ignore-scripts --no-audit --no-fund --include-workspace-root \
      -w services/api -w services/worker -w apps/web -w apps/admin -w packages/shared \
 && npm cache clean --force
# Hai gói này cần phần mã máy nên được chạy script cài đặt; mọi gói khác vẫn bị tắt script.
RUN npm rebuild bcrypt canvas --ignore-scripts=false

FROM deps AS app
# phông chữ có đủ dấu tiếng Việt cho ảnh bìa và hóa đơn
RUN apt-get update && apt-get install -y --no-install-recommends fonts-yanone-kaffeesatz fonts-vollkorn && rm -rf /var/lib/apt/lists/*
COPY tsconfig.base.json ./
COPY packages packages
COPY services services
RUN npx prisma generate --schema services/api/prisma/schema.prisma
ENV NODE_ENV=production PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium

FROM deps AS site
COPY tsconfig.base.json ./
COPY packages packages
COPY apps/web apps/web
COPY apps/admin apps/admin
RUN npm run build -w apps/web && npm run build -w apps/admin

FROM nginx:alpine AS web
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=site /app/apps/web/dist /usr/share/nginx/html
COPY --from=site /app/apps/admin/dist /usr/share/nginx/html/quan-tri
