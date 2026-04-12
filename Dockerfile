# ----------------------------------------------------------
# J.A.R.V.I.S. — Personal AI Agent
# Multi-stage Docker build (Debian Slim)
# ----------------------------------------------------------

# ---- Stage 1: Dependencies ----
FROM node:22-slim AS deps

WORKDIR /app

# Install build toolchain for native modules (better-sqlite3)
RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 build-essential \
    && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./
RUN npm ci

# ---- Stage 2: Runtime ----
FROM node:22-slim AS runtime

WORKDIR /app

# Runtime deps: python3 + pip (whisper), ffmpeg (audio decoding)
RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 python3-pip python3-setuptools ffmpeg \
    && pip3 install --break-system-packages "openai-whisper>=20250625" \
    && apt-get clean && rm -rf /var/lib/apt/lists/*

# Copy node_modules from deps stage
COPY --from=deps /app/node_modules ./node_modules

# Copy application source
COPY package.json package-lock.json tsconfig.json ./
COPY src ./src

# Create writable directories
RUN mkdir -p /app/data /app/tmp

# Volumes for persistence and skills
VOLUME ["/app/data", "/app/.agents/skills"]

# Use non-root user for security
RUN groupadd -r jarvis && useradd -r -g jarvis jarvis \
    && chown -R jarvis:jarvis /app
USER jarvis

CMD ["npx", "tsx", "src/index.ts"]
