# syntax=docker/dockerfile:1.7

ARG NODE_VERSION=26.13.0
ARG NGINX_VERSION=1.30.7
ARG SITE_BUILD=website-builder

FROM docker.io/node:${NODE_VERSION}-trixie-slim AS website-builder

USER node
RUN mkdir -p /home/node/workspace
WORKDIR /home/node/workspace

COPY --chown=node:node package.json package-lock.json ./
RUN npm ci --ignore-scripts

COPY --chown=node:node next.config.js postcss.config.js source.config.ts source.andromeda-docs.config.ts source.andromeda-docs.shared.ts tsconfig.json ./
COPY --chown=node:node app/ app/
COPY --chown=node:node components/ components/
COPY --chown=node:node lib/ lib/
COPY --chown=node:node content/blog/ content/blog/
COPY --chown=node:node public/ public/
COPY --chown=node:node styles/ styles/

FROM website-builder AS docs-builder

COPY --from=project-docs --chown=node:node . project-docs/
COPY --chown=node:node <<EOF public/.access-check
EOF

RUN printf '%s\n' '{"andromeda-docs":"project-docs"}' > docs.local.json

FROM ${SITE_BUILD} AS builder

ARG SITE_TARGET

RUN npm run build

FROM docker.io/nginx/nginx-unprivileged:${NGINX_VERSION}-trixie AS production

ARG NGINX_VERSION
ARG SITE_TARGET
ARG SITE_BASE_PATH
ARG SITE_IMAGE_TITLE=${SITE_TARGET}
ARG SITE_IMAGE_DESCRIPTION="Static website"
ARG SITE_IMAGE_URL=https://github.com/greybodygames/website
ARG SITE_IMAGE_LICENSE=""

LABEL org.opencontainers.image.authors="Sayak Mukhopadhyay" \
      org.opencontainers.image.url="${SITE_IMAGE_URL}" \
      org.opencontainers.image.licenses="${SITE_IMAGE_LICENSE}" \
      org.opencontainers.image.title="${SITE_IMAGE_TITLE}" \
      org.opencontainers.image.description="${SITE_IMAGE_DESCRIPTION}" \
      org.opencontainers.image.base.name="docker.io/nginx/nginx-unprivileged:${NGINX_VERSION}-trixie"

COPY --chown=nginx:nginx --from=builder /home/node/workspace/out/ /usr/share/nginx/html${SITE_BASE_PATH}/
COPY --chown=nginx:nginx --from=builder /home/node/workspace/out/404.html /usr/share/nginx/html/404.html
COPY --chown=nginx:nginx --from=builder /home/node/workspace/out/index.txt /usr/share/nginx/html${SITE_BASE_PATH:-/index}.txt
COPY --chown=nginx:nginx nginx.conf /etc/nginx/conf.d/default.conf

USER nginx
EXPOSE 8080
