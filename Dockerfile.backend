# ==============================================================================
# AgroHelper Backend - Production Multi-Stage Dockerfile
# Stage 1: TypeScript Compilation & Asset Bundling
# Stage 2: Minimalist Node.js 22 Alpine Production Runtime
# ==============================================================================

# --- Stage 1: Builder ---
FROM node:22-alpine AS builder

WORKDIR /app

# Install all dependencies including devDependencies for build
COPY package*.json ./
RUN npm ci

# Copy TypeScript configuration and source code
COPY tsconfig.json ./
COPY src/ ./src/

# Compile TypeScript to JavaScript and bundle SQL schema
RUN npm run build

# --- Stage 2: Production Runner ---
FROM node:22-alpine AS runner

WORKDIR /app

LABEL maintainer="AgroHelper Team <support@agrohelper.com>"
LABEL description="AgroHelper Node.js Express REST API Container"

# Set production environment
ENV NODE_ENV=production
ENV PORT=5000

# Install production dependencies only
COPY package*.json ./
RUN npm ci --omit=dev

# Copy compiled application from builder
COPY --from=builder /app/dist ./dist

# Create local data directory for embedded SQLite fallback & ensure permissions
RUN mkdir -p /app/data && chown -R node:node /app

# Run as non-root user for enhanced security
USER node

# Expose API service port
EXPOSE 5000

# Container healthcheck using backend /api/health endpoint
HEALTHCHECK --interval=20s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -q --spider http://localhost:5000/api/health || exit 1

# Start server with graceful signal handling
CMD ["node", "dist/server.js"]
