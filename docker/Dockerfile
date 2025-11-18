# Multi-stage Docker build for Code Tutorial Automator

# Stage 1: Build React frontend
FROM node:18-alpine AS frontend-build
WORKDIR /app/client
COPY client/package*.json ./
RUN npm ci --only=production
COPY client/ ./
RUN npm run build

# Stage 2: Backend with code execution environment
FROM node:18-alpine AS backend
WORKDIR /app

# Install system dependencies for code execution
RUN apk add --no-cache \
    python3 \
    py3-pip \
    openjdk11 \
    gcc \
    g++ \
    make \
    git \
    chromium \
    nss \
    freetype \
    freetype-dev \
    harfbuzz \
    ca-certificates \
    ttf-freefont

# Set Puppeteer to use installed Chromium
ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true \
    PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium-browser

# Copy backend package files
COPY package*.json ./
RUN npm ci --only=production

# Copy backend source
COPY server/ ./server/
COPY database/ ./database/

# Copy built frontend
COPY --from=frontend-build /app/client/build ./server/public

# Create directories for temporary files
RUN mkdir -p /app/server/temp /app/server/public/videos

# Set permissions
RUN chmod -R 755 /app/server/temp /app/server/public/videos

# Expose port
EXPOSE 5000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD node -e "require('http').get('http://localhost:5000/health', (res) => { process.exit(res.statusCode === 200 ? 0 : 1) })"

# Start the application
CMD ["node", "server/index.js"]