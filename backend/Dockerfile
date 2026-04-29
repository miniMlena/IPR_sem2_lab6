# 1 этап: Dependencies
FROM node:20-alpine AS dependencies
WORKDIR /app

COPY package*.json ./

RUN npm ci --omit=optional

# 2 этап: Production dependencies
FROM node:20-alpine AS prod-dependencies
WORKDIR /app

COPY package*.json ./

RUN npm ci --omit=dev --omit=optional && \
    npm cache clean --force

# 3 этап: Production
FROM node:20-alpine AS production
WORKDIR /app

RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

COPY --from=prod-dependencies --chown=nodejs:nodejs /app/node_modules ./node_modules

COPY --chown=nodejs:nodejs . .

USER nodejs

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/health', (r) => {if (r.statusCode !== 200) throw new Error(r.statusCode)})"

CMD ["sh", "-c", "node src/migrations.js && node src/index.js"]