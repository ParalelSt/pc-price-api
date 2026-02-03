# Deployment & Setup Guide

Complete instructions for deploying the PC Upgrade Analyzer API to production.

---

## Table of Contents

- [Development Setup](#development-setup)
- [Production Deployment](#production-deployment)
- [Docker Deployment](#docker-deployment)
- [Environment Configuration](#environment-configuration)
- [Database Setup](#database-setup)
- [API Key Management](#api-key-management)
- [Monitoring & Logging](#monitoring--logging)
- [Performance Tuning](#performance-tuning)
- [Security Hardening](#security-hardening)
- [Troubleshooting](#troubleshooting)

---

## Development Setup

### Prerequisites

- Node.js 18+ LTS
- npm or yarn
- Git

### Installation

```bash
# Clone repository
git clone https://github.com/your-org/pc-upgrade-api.git
cd pc-upgrade-api

# Install dependencies
npm install

# Create .env file
cp .env.example .env
```

### Configuration

Edit `.env`:

```env
# Server
PORT=3000
NODE_ENV=development

# API Key
API_KEY=dev-key-12345678901234567890

# Database (optional)
DATABASE_URL=postgresql://user:password@localhost:5432/upgrade_api

# Logging
LOG_LEVEL=debug
```

### Running Locally

```bash
# Development mode (with auto-reload)
npm run dev

# Production build
npm run build
npm run start
```

The server will start on `http://localhost:3000`

### Testing

```bash
# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Watch mode
npm run test:watch
```

---

## Production Deployment

### Pre-Deployment Checklist

- [ ] All tests passing: `npm test`
- [ ] No linting errors: `npm run lint`
- [ ] Build succeeds: `npm run build`
- [ ] Environment variables configured
- [ ] API key set to strong random value
- [ ] SSL certificates obtained (HTTPS)
- [ ] Rate limiting configured
- [ ] Monitoring/alerting setup
- [ ] Backup strategy in place

### Build for Production

```bash
# Build TypeScript
npm run build

# Output: dist/ directory with compiled JavaScript
```

### Using PM2 (Recommended for Traditional Servers)

```bash
# Install PM2 globally
npm install -g pm2

# Create ecosystem.config.js
cat > ecosystem.config.js << 'EOF'
module.exports = {
  apps: [
    {
      name: 'upgrade-api',
      script: './dist/app.js',
      instances: 'max',
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'production',
        PORT: 3000
      },
      error_file: './logs/error.log',
      out_file: './logs/out.log',
      log_file: './logs/combined.log',
      time_format: 'YYYY-MM-DD HH:mm:ss Z'
    }
  ]
};
EOF

# Start with PM2
pm2 start ecosystem.config.js

# Make it restart on system boot
pm2 startup
pm2 save
```

### Using Systemd (Linux)

Create `/etc/systemd/system/upgrade-api.service`:

```ini
[Unit]
Description=PC Upgrade Analyzer API
After=network.target

[Service]
Type=simple
User=api-user
WorkingDirectory=/opt/upgrade-api
Environment="NODE_ENV=production"
Environment="PORT=3000"
EnvironmentFile=/opt/upgrade-api/.env
ExecStart=/usr/bin/node /opt/upgrade-api/dist/app.js
Restart=on-failure
RestartSec=10

[Install]
WantedBy=multi-user.target
```

Enable and start:

```bash
sudo systemctl enable upgrade-api
sudo systemctl start upgrade-api
sudo systemctl status upgrade-api
```

---

## Docker Deployment

### Dockerfile

```dockerfile
# Multi-stage build for smaller image
FROM node:18-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# Production image
FROM node:18-alpine

WORKDIR /app

# Create non-root user
RUN addgroup -g 1001 -S nodejs && adduser -S nodejs -u 1001

COPY package*.json ./
RUN npm ci --only=production

COPY --from=builder --chown=nodejs:nodejs /app/dist ./dist

USER nodejs
EXPOSE 3000
ENV NODE_ENV=production

HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/health', (r) => {if (r.statusCode !== 200) throw new Error(r.statusCode)})"

CMD ["node", "dist/app.js"]
```

### .dockerignore

```
node_modules
npm-debug.log
dist
.git
.gitignore
.env.example
README.md
docs
test
```

### Docker Compose

```yaml
version: "3.9"

services:
  api:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - API_KEY=${API_KEY}
      - PORT=3000
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3000/health"]
      interval: 30s
      timeout: 10s
      retries: 3
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "3"

  # Optional: reverse proxy
  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf:ro
      - ./certs:/etc/nginx/certs:ro
    depends_on:
      - api

  # Optional: monitoring
  prometheus:
    image: prom/prometheus:latest
    volumes:
      - ./prometheus.yml:/etc/prometheus/prometheus.yml:ro
      - prometheus_data:/prometheus
    ports:
      - "9090:9090"

volumes:
  prometheus_data:
```

### Build and Run

```bash
# Build image
docker build -t upgrade-api:latest .

# Run container
docker run -d \
  --name upgrade-api \
  -p 3000:3000 \
  -e API_KEY=your-secure-key \
  --restart unless-stopped \
  upgrade-api:latest

# Using Docker Compose
docker-compose up -d

# View logs
docker logs -f upgrade-api

# Stop container
docker stop upgrade-api
```

---

## Environment Configuration

### .env File Template

```env
# Application
NODE_ENV=production
PORT=3000

# Security
API_KEY=your-secure-random-key-here-min-32-chars
ALLOWED_ORIGINS=https://example.com,https://app.example.com

# Database (optional for future use)
DATABASE_URL=postgresql://user:password@db.example.com:5432/upgrade_api
DB_POOL_SIZE=20
DB_TIMEOUT=5000

# Logging
LOG_LEVEL=info
LOG_FORMAT=json

# Rate Limiting
RATE_LIMIT_REQUESTS=100
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_SKIP_SUCCESSFUL=false

# Caching
CACHE_TTL_SECONDS=3600
CACHE_ENABLED=true

# Monitoring
SENTRY_DSN=https://key@sentry.io/project-id
DATADOG_API_KEY=your-datadog-key

# Feature Flags
ENABLE_PRICING_API=false
ENABLE_WEBHOOKS=true
ENABLE_ANALYTICS=true

# Timeouts
REQUEST_TIMEOUT_MS=30000
DB_QUERY_TIMEOUT_MS=5000

# Email (for alerts)
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=alerts@example.com
SMTP_PASS=password
```

### Production Security Best Practices

```env
# Use strong, randomly generated API keys (min 32 chars)
API_KEY=$(head -c 32 /dev/urandom | base64)

# Use environment-specific values
NODE_ENV=production

# Never commit .env files
# Use managed secrets services instead:
# - AWS Secrets Manager
# - HashiCorp Vault
# - Azure Key Vault
# - Google Secret Manager
```

---

## Database Setup

### PostgreSQL Initialization (Optional)

```sql
-- Create database
CREATE DATABASE upgrade_api;

-- Create schema for analyses
CREATE SCHEMA IF NOT EXISTS public;

-- Create analyses table
CREATE TABLE public.analyses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cpu_id VARCHAR(50) NOT NULL,
  gpu_id VARCHAR(50) NOT NULL,
  ram_gb INTEGER NOT NULL,
  use_case VARCHAR(20) NOT NULL,
  resolution VARCHAR(20) NOT NULL,
  result JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX idx_analyses_created_at ON public.analyses(created_at DESC);
CREATE INDEX idx_analyses_use_case ON public.analyses(use_case);

-- Create API logs table
CREATE TABLE public.api_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  endpoint VARCHAR(255) NOT NULL,
  method VARCHAR(10) NOT NULL,
  status_code INTEGER NOT NULL,
  response_time_ms INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_api_logs_created_at ON public.api_logs(created_at DESC);
```

---

## API Key Management

### Generating Secure Keys

```bash
# Using OpenSSL
openssl rand -hex 32

# Using Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Using /dev/urandom
head -c 32 /dev/urandom | base64
```

### Key Rotation Strategy

```bash
# 1. Generate new key
NEW_KEY=$(openssl rand -hex 32)

# 2. Add to environment (keep old key temporarily)
# Update .env or secrets manager

# 3. Restart application (with both keys active)

# 4. Update all clients to use new key
# (Wait 24 hours for propagation)

# 5. Remove old key
# Update .env or secrets manager

# 6. Restart application
```

### Managing Multiple Keys (Recommended)

```javascript
// In src/middleware/apiKey.ts
const VALID_API_KEYS = [
  process.env.API_KEY_PRIMARY,
  process.env.API_KEY_SECONDARY, // For rotation
  process.env.API_KEY_DEVELOPMENT // For testing
];

export function validateApiKey(context: Context, next: Next) {
  const auth = context.req.header('Authorization') || '';
  const token = auth.replace('Bearer ', '');

  if (!VALID_API_KEYS.includes(token)) {
    return context.json({ error: 'Invalid API key' }, 401);
  }

  return next();
}
```

---

## Monitoring & Logging

### Structured Logging with Winston

```javascript
// src/utils/logger.ts
import winston from "winston";

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || "info",
  format: winston.format.json(),
  defaultMeta: { service: "upgrade-api" },
  transports: [
    new winston.transports.File({ filename: "logs/error.log", level: "error" }),
    new winston.transports.File({ filename: "logs/combined.log" }),
  ],
});

if (process.env.NODE_ENV !== "production") {
  logger.add(
    new winston.transports.Console({
      format: winston.format.simple(),
    }),
  );
}

export default logger;
```

### Metrics Collection (Prometheus)

```typescript
import { register, Counter, Histogram } from "prom-client";

const httpRequestDuration = new Histogram({
  name: "http_request_duration_seconds",
  help: "Duration of HTTP requests in seconds",
  labelNames: ["method", "route", "status_code"],
});

const analysisCounter = new Counter({
  name: "analyses_total",
  help: "Total number of analyses performed",
  labelNames: ["use_case", "bottleneck"],
});

// Middleware
export function metricsMiddleware(context: Context, next: Next) {
  const start = Date.now();
  next().then(() => {
    const duration = (Date.now() - start) / 1000;
    httpRequestDuration
      .labels(context.req.method, context.req.path, context.res.status)
      .observe(duration);
  });
}

// Metrics endpoint
app.get("/metrics", (context) => {
  context.header("Content-Type", register.contentType);
  return context.text(register.metrics());
});
```

### Error Tracking with Sentry

```typescript
import * as Sentry from "@sentry/node";

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 1.0,
});

app.use((context, next) => {
  try {
    return next();
  } catch (error) {
    Sentry.captureException(error);
    throw error;
  }
});
```

---

## Performance Tuning

### Response Caching

```typescript
import NodeCache from "node-cache";

const cache = new NodeCache({
  stdTTL: parseInt(process.env.CACHE_TTL_SECONDS || "3600"),
  checkperiod: 120,
});

app.post("/upgrade/analyze", async (context) => {
  const cacheKey = JSON.stringify(context.req.body);
  const cached = cache.get(cacheKey);

  if (cached) {
    return context.json(cached);
  }

  const result = await analyzeUpgrade(context.req.body);
  cache.set(cacheKey, result);
  return context.json(result);
});
```

### Rate Limiting

```typescript
import rateLimit from "hono-ratelimit";

app.use(
  rateLimit({
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || "900000"),
    max: parseInt(process.env.RATE_LIMIT_REQUESTS || "100"),
    message: "Too many requests, please try again later.",
    standardHeaders: true,
    legacyHeaders: false,
  }),
);
```

### Database Connection Pooling

```typescript
import { Pool } from "pg";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: parseInt(process.env.DB_POOL_SIZE || "20"),
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

pool.on("error", (err) => {
  logger.error("Unexpected error on idle client", err);
});
```

---

## Security Hardening

### CORS Configuration

```typescript
import cors from "@hono/cors";

app.use(
  cors({
    origin: process.env.ALLOWED_ORIGINS?.split(",") || [
      "http://localhost:3000",
    ],
    credentials: true,
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    maxAge: 600,
  }),
);
```

### HTTPS Enforcement

```typescript
// nginx.conf
server {
  listen 80;
  server_name api.example.com;
  return 301 https://$server_name$request_uri;
}

server {
  listen 443 ssl http2;
  server_name api.example.com;

  ssl_certificate /etc/letsencrypt/live/api.example.com/fullchain.pem;
  ssl_certificate_key /etc/letsencrypt/live/api.example.com/privkey.pem;

  # Security headers
  add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
  add_header X-Content-Type-Options "nosniff" always;
  add_header X-Frame-Options "DENY" always;
  add_header X-XSS-Protection "1; mode=block" always;

  location / {
    proxy_pass http://api:3000;
  }
}
```

### Input Sanitization

```typescript
import DOMPurify from "isomorphic-dompurify";

app.use(async (context, next) => {
  // Sanitize string inputs
  if (context.req.method === "POST") {
    const body = await context.req.json();
    const sanitized = Object.entries(body).reduce((acc, [key, value]) => {
      acc[key] = typeof value === "string" ? DOMPurify.sanitize(value) : value;
      return acc;
    }, {});
    context.req.body = sanitized;
  }
  return next();
});
```

---

## Troubleshooting

### Common Issues

#### API not responding

```bash
# Check if service is running
systemctl status upgrade-api

# Check logs
tail -f /var/log/upgrade-api.log

# Verify port is listening
netstat -tlnp | grep 3000

# Restart service
systemctl restart upgrade-api
```

#### High memory usage

```bash
# Monitor with top
top -p $(pgrep -f 'node dist/app.js')

# Check for memory leaks
node --inspect dist/app.js
# Use Chrome DevTools to profile

# Restart container
docker restart upgrade-api
```

#### Database connection issues

```bash
# Test connection
psql postgresql://user:password@db:5432/upgrade_api

# Check connection pool
SELECT count(*) FROM pg_stat_activity WHERE datname = 'upgrade_api';

# Increase pool size if needed
DB_POOL_SIZE=30
```

#### Rate limiting blocking requests

```bash
# Check rate limit headers
curl -i https://api.example.com/upgrade/analyze \
  -H "Authorization: Bearer key"

# Look for X-RateLimit-* headers
# Adjust RATE_LIMIT_REQUESTS if too strict
```

### Health Checks

```bash
# Basic health check
curl http://localhost:3000/health

# With timeout
curl --max-time 5 http://localhost:3000/health

# Automated monitoring
watch -n 5 'curl -s http://localhost:3000/health | jq .'
```

---

**Next Steps**: See [INTEGRATION_GUIDE.md](./INTEGRATION_GUIDE.md) for client integration and [CODE_EXAMPLES.md](./CODE_EXAMPLES.md) for implementation examples.
