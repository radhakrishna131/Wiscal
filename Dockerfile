# Multi-stage Dockerfile for VoiceCare Production Deployment
# -------------------------------------------------------------
# Stage 1: Build the React + TypeScript + Vite Frontend
# -------------------------------------------------------------
FROM node:22-bookworm-slim AS frontend-builder

WORKDIR /app/frontend

COPY frontend/package.json ./
RUN npm install

COPY frontend/ ./
RUN npm run build

# -------------------------------------------------------------
# Stage 2: Production Server Runner
# -------------------------------------------------------------
FROM node:22-bookworm-slim

WORKDIR /app

# Ensure data and upload directories exist
RUN mkdir -p /app/backend/uploads/documents /app/data

# Install backend production dependencies
COPY backend/package.json ./backend/
WORKDIR /app/backend
RUN npm install --omit=dev

# Copy backend source
COPY backend/ ./

# Copy compiled frontend from builder stage
COPY --from=frontend-builder /app/frontend/dist /app/frontend/dist

# Switch back to app root
WORKDIR /app

# Expose single unified application port (frontend + API)
EXPOSE 3000

ENV PORT=3000
ENV NODE_ENV=production
ENV DB_PATH=/app/data/voicecare.db

HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD node -e "fetch('http://localhost:3000/api/health').then(r => r.ok ? process.exit(0) : process.exit(1)).catch(() => process.exit(1))"

CMD ["node", "backend/src/server.js"]
