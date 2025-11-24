# ============================================
# Multi-Stage Dockerfile for SellByChat AI
# ============================================
# Stage 1: Build the React frontend
# Stage 2: Serve frontend + backend with Express
# ============================================

# --- STAGE 1: BUILD FRONTEND ---
FROM node:18-slim AS builder

WORKDIR /app

# Accept build arguments for Vite environment variables
# Provide default values to ensure build succeeds with correct credentials
ARG VITE_SUPABASE_URL=https://quqyqbuneyfcqteuvnpf.supabase.co
ARG VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF1cXlxYnVuZXlmY3F0ZXV2bnBmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM3NzU3NDEsImV4cCI6MjA3OTM1MTc0MX0.6lIbyxAheIXoCdaio1BFYao7DcUThQ3hy5rOoTzu2HQ

# Copy package files
COPY package*.json ./

# Install ALL dependencies (including devDependencies for build)
# Use npm install since package-lock.json may not exist
RUN npm install

# Copy source code
COPY . .

# CRITICAL: Ensure .env file exists for Vite build
# If .env doesn't exist, create it from build args
RUN if [ -z "$VITE_SUPABASE_URL" ]; then \
      echo "Warning: VITE_SUPABASE_URL not set as build arg" ; \
    fi && \
    echo "VITE_SUPABASE_URL=${VITE_SUPABASE_URL}" > .env && \
    echo "VITE_SUPABASE_ANON_KEY=${VITE_SUPABASE_ANON_KEY}" >> .env

# Build the React frontend with Vite
# Vite will read from .env file
RUN npm run build

# --- STAGE 2: PRODUCTION RUNTIME ---
FROM node:18-slim

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install ONLY production dependencies
# Use npm install since package-lock.json may not exist
RUN npm install --production

# Copy the built frontend from the builder stage
COPY --from=builder /app/dist ./dist

# Copy the backend server
COPY server.js ./

# Expose the port (Cloud Run uses PORT env var, defaults to 8080)
EXPOSE 8080

# Set environment to production
ENV NODE_ENV=production

# Start the Express server
# This serves both the API routes AND the static frontend
CMD ["npm", "start"]
