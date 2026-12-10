# Docker Hub از ایران باز نمی‌شود؛ ایمیج‌ها از میرور آروان می‌آیند.
# خط «# syntax=» اضافه نکنید، خودش از Docker Hub دانلود می‌شود.
ARG NODE_IMAGE=docker.arvancloud.ir/node:22-slim

# ---------- build ----------
FROM ${NODE_IMAGE} AS builder
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

# Coolify مقدار NODE_ENV=production می‌فرستد؛ بدون include=dev تایپ‌اسکریپت نصب نمی‌شود
COPY package.json package-lock.json ./
RUN npm ci --include=dev --no-audit --no-fund

COPY . .
RUN NODE_ENV=production npm run build

# ---------- run ----------
FROM ${NODE_IMAGE} AS runner
WORKDIR /app
# HOSTNAME را داکر نام کانتینر می‌گذارد و Next فقط روی همان گوش می‌دهد؛ پس صریح 0.0.0.0
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    HOSTNAME=0.0.0.0 \
    PORT=3000 \
    DATA_DIR=/app/data

# مالکیت این پوشه به volume تازه هم می‌رسد، پس کاربر node می‌تواند در آن بنویسد
RUN mkdir -p /app/data && chown node:node /app /app/data

COPY --chown=node:node --from=builder /app/.next/standalone ./
COPY --chown=node:node --from=builder /app/.next/static ./.next/static
COPY --chown=node:node --from=builder /app/public ./public

USER node
EXPOSE 3000

# ایمیج slim نه curl دارد نه wget
HEALTHCHECK --interval=15s --timeout=5s --start-period=20s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:3000/api/health').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"]

CMD ["node", "server.js"]
