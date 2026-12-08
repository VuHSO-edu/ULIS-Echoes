# Stage 1: Build frontend (React + Vite)
FROM node:22-alpine AS builder
WORKDIR /build
COPY client/package*.json ./
RUN npm ci
COPY client/ ./
RUN npm run build

# Stage 2: Production runtime (Node 22 Alpine + Express + SQLite)
FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production

COPY server/package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY server/src ./src
RUN mkdir -p ./data
COPY --from=builder /build/dist ./public

EXPOSE 4000
CMD ["sh", "-c", "node src/seed/run.js && node src/index.js"]
