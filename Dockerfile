FROM node:24-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json ./
RUN env -u GITHUB_TOKEN -u GH_TOKEN -u NPM_TOKEN npm ci --ignore-scripts --no-audit --no-fund

COPY . .
RUN npm run build

FROM nginxinc/nginx-unprivileged:1.30-alpine3.24 AS runtime
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder --chown=nginx:nginx /app/dist /usr/share/nginx/html

EXPOSE 8080
HEALTHCHECK --interval=10s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/healthz >/dev/null || exit 1
