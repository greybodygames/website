# syntax=docker/dockerfile:1.7

ARG NGINX_VERSION=1.30.7
FROM docker.io/nginx/nginx-unprivileged:${NGINX_VERSION}-trixie

ARG SITE_PROFILE
COPY nginx/site.conf /etc/nginx/conf.d/default.conf
COPY --chown=nginx:nginx --from=site-output / /usr/share/nginx/html/site/

RUN set -eu; cd /usr/share/nginx/html/site; test -f index.html; test ! -e types; \
    case "$SITE_PROFILE" in \
      greybodygames) test -f blog/index.html && test ! -e docs ;; \
      andromeda) test -f docs/index.html && test ! -e blog ;; \
      *) exit 1 ;; \
    esac

EXPOSE 8080
