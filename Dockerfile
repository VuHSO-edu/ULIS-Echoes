# syntax=docker/dockerfile:1

# Stage 1: Build frontend (React + Vite)
FROM node:22-alpine AS builder
WORKDIR /build
COPY client/package*.json ./
RUN --mount=type=cache,target=/root/.npm \
    npm ci --no-audit --no-fund --prefer-offline \
      --maxsockets=6 --fetch-retries=5 --fetch-retry-mintimeout=15000 --fetch-retry-maxtimeout=60000
COPY client/ ./
RUN npm run build

# Stage 2: Production runtime (Node 22 Alpine + Express + SQLite)
FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production

COPY server/package*.json ./
RUN --mount=type=cache,target=/root/.npm \
    npm ci --omit=dev --no-audit --no-fund --prefer-offline \
      --maxsockets=6 --fetch-retries=5 --fetch-retry-mintimeout=15000 --fetch-retry-maxtimeout=60000

COPY server/src ./src
RUN mkdir -p ./data
COPY --from=builder /build/dist ./public

EXPOSE 4000
CMD ["sh", "-c", "node src/seed/run.js && exec node src/index.js"]
