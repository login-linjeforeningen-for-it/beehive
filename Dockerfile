# Builder
FROM oven/bun:1.4.5-alpine AS builder
WORKDIR /app

COPY package.json bun.lock bunfig.toml ./
RUN bun install --frozen-lockfile

COPY . .
RUN bun run lint
RUN bun run build

# Runtime
FROM oven/bun:1.4.5-alpine
WORKDIR /app

RUN apk upgrade --no-cache && addgroup -S -g 102 app && adduser -S -u 101 -G app app \
    && apk add --no-cache varnish=7.7.3-r0

COPY --from=builder --chown=app:app /app/.next/standalone ./
COPY --from=builder --chown=app:app /app/.next/static ./.next/static
COPY --from=builder --chown=app:app /app/public ./public

COPY default.vcl /etc/varnish/default.vcl

RUN chown app:app /etc/varnish
RUN chown app:app /var/lib/varnish
USER app

ENV HOSTNAME=0.0.0.0
ENV PORT=3001
EXPOSE 3000

CMD ["sh", "-c", "varnishd -a :3000 -f /etc/varnish/default.vcl -s malloc,1g & exec bun server.js"]
