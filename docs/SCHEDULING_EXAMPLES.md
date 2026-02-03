# Cron & Scheduling Examples

## Production Scheduling Options

### Option 1: Simple Cron Jobs (Recommended for most setups)

Add to your system crontab:

```bash
# Edit crontab
crontab -e

# Add these lines:

# Fetch all component data daily at 2 AM
0 2 * * * cd /path/to/pc-upgrade-advisor-api && npm run ingest

# Fetch pricing data twice daily (8 AM and 8 PM)
0 8,20 * * * cd /path/to/pc-upgrade-advisor-api && npm run ingest:prices

# Optional: daily log rotation (keep logs from last 30 days)
0 3 * * * find /path/to/pc-upgrade-advisor-api/data-cache -name "ingestion.log*" -mtime +30 -delete
```

**Why:** Simple, standard Unix approach. Works on any server.

---

### Option 2: Node.js Scheduler (node-schedule)

Perfect for running inside the same Node process.

**Install:**

```bash
npm install node-schedule
```

**Implementation:**

Create `src/scheduler-init.ts`:

```typescript
import schedule from "node-schedule";
import { runIngestion, runPricingIngestion } from "./ingestion/orchestrator";
import { logInfo } from "./ingestion/logger";

/**
 * Initialize scheduled tasks
 * Call this once on app startup
 */
export function initializeScheduler(): void {
  // Component data: daily at 2 AM
  schedule.scheduleJob("0 2 * * *", async () => {
    logInfo("Starting scheduled component data ingestion");
    try {
      await runIngestion();
      logInfo("Scheduled ingestion completed successfully");
    } catch (error) {
      logInfo("Scheduled ingestion failed", {
        error: error instanceof Error ? error.message : String(error),
      });
    }
  });

  // Pricing data: twice daily (8 AM and 8 PM)
  schedule.scheduleJob("0 8,20 * * *", async () => {
    logInfo("Starting scheduled pricing ingestion");
    try {
      await runPricingIngestion();
      logInfo("Scheduled pricing ingestion completed successfully");
    } catch (error) {
      logInfo("Scheduled pricing ingestion failed", {
        error: error instanceof Error ? error.message : String(error),
      });
    }
  });

  logInfo("Scheduler initialized", {
    componentSchedule: "daily at 2 AM",
    pricingSchedule: "twice daily (8 AM and 8 PM)",
  });
}
```

Update `src/server.ts`:

```typescript
import { serve } from "@hono/node-server";
import { app } from "./app";
import { initializeScheduler } from "./scheduler-init";

const PORT = 3000;

// Initialize scheduler on startup
initializeScheduler();

serve(
  {
    fetch: app.fetch,
    port: PORT,
  },
  (info) => {
    console.log(`API running on http://localhost:${PORT}`);
    console.log(`Scheduled ingestion tasks initialized`);
  },
);
```

**Why:** Scheduler runs in the same process, no external dependencies.

---

### Option 3: APScheduler (Python alternative)

For multi-service setups where you want a separate scheduler.

**Install:**

```bash
pip install apscheduler
```

Create `scheduler.py`:

```python
from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.cron import CronTrigger
import subprocess
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

scheduler = BackgroundScheduler()

def run_full_ingestion():
    """Run full data ingestion"""
    logger.info("Starting full data ingestion...")
    result = subprocess.run(
        ["npm", "run", "ingest"],
        cwd="/path/to/pc-upgrade-advisor-api",
        capture_output=True,
        text=True
    )
    if result.returncode == 0:
        logger.info("Ingestion completed successfully")
    else:
        logger.error(f"Ingestion failed: {result.stderr}")

def run_pricing_ingestion():
    """Run pricing ingestion only"""
    logger.info("Starting pricing ingestion...")
    result = subprocess.run(
        ["npm", "run", "ingest:prices"],
        cwd="/path/to/pc-upgrade-advisor-api",
        capture_output=True,
        text=True
    )
    if result.returncode == 0:
        logger.info("Pricing ingestion completed successfully")
    else:
        logger.error(f"Pricing ingestion failed: {result.stderr}")

# Schedule component data: daily at 2 AM
scheduler.add_job(
    run_full_ingestion,
    CronTrigger(hour=2, minute=0),
    id="component_ingestion",
    name="Component Data Ingestion",
)

# Schedule pricing: twice daily (8 AM and 8 PM)
scheduler.add_job(
    run_pricing_ingestion,
    CronTrigger(hour="8,20", minute=0),
    id="pricing_ingestion",
    name="Pricing Data Ingestion",
)

if __name__ == "__main__":
    scheduler.start()
    logger.info("Scheduler started")
    try:
        while True:
            pass
    except KeyboardInterrupt:
        scheduler.shutdown()
        logger.info("Scheduler stopped")
```

Run with:

```bash
python scheduler.py
```

**Why:** Good for complex setups with multiple microservices.

---

### Option 4: Kubernetes CronJob

For containerized deployments.

Create `k8s/cron-ingestion.yaml`:

```yaml
apiVersion: batch/v1
kind: CronJob
metadata:
  name: pc-upgrade-ingestion
spec:
  schedule: "0 2 * * *" # 2 AM daily
  jobTemplate:
    spec:
      template:
        spec:
          containers:
            - name: ingestion
              image: your-registry/pc-upgrade-api:latest
              command: ["npm", "run", "ingest"]
              env:
                - name: NODE_ENV
                  value: "production"
          restartPolicy: OnFailure

---
apiVersion: batch/v1
kind: CronJob
metadata:
  name: pc-upgrade-pricing
spec:
  schedule: "0 8,20 * * *" # 8 AM and 8 PM
  jobTemplate:
    spec:
      template:
        spec:
          containers:
            - name: pricing
              image: your-registry/pc-upgrade-api:latest
              command: ["npm", "run", "ingest:prices"]
              env:
                - name: NODE_ENV
                  value: "production"
          restartPolicy: OnFailure
```

Deploy with:

```bash
kubectl apply -f k8s/cron-ingestion.yaml
```

**Why:** Ideal for Kubernetes deployments.

---

### Option 5: Docker Compose with Cron Container

For local development or Docker Swarm.

Create `docker-compose.yml`:

```yaml
version: "3.8"

services:
  api:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - API_KEY=${API_KEY:-default-dev-key}
    volumes:
      - ./data-cache:/app/data-cache
    command: npm run dev

  ingestion:
    build: .
    environment:
      - NODE_ENV=production
    volumes:
      - ./data-cache:/app/data-cache
    command: sh -c "
      while true; do
        sleep 7200 &&
        npm run ingest:prices;
      done
    "
    # Alternative: use supercronic
    # entrypoint: supercronic
    # command: /etc/cron.d/crontab
```

Create `/etc/cron.d/crontab` in container:

```
0 2 * * * cd /app && npm run ingest
0 8,20 * * * cd /app && npm run ingest:prices
```

Run with:

```bash
docker-compose up
```

**Why:** Good for containerized local development.

---

### Option 6: AWS Lambda + EventBridge

For serverless deployments.

**Create Lambda function:**

```typescript
// lambda/ingestion.ts
import {
  runIngestion,
  runPricingIngestion,
} from "../src/ingestion/orchestrator";

export const ingestAllHandler = async () => {
  try {
    const result = await runIngestion();
    return {
      statusCode: 200,
      body: JSON.stringify(result),
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: String(error) }),
    };
  }
};

export const ingestPricingHandler = async () => {
  try {
    const result = await runPricingIngestion();
    return {
      statusCode: 200,
      body: JSON.stringify(result),
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: String(error) }),
    };
  }
};
```

**EventBridge Rules (AWS Console or Terraform):**

```
Rule 1:
  Schedule: cron(0 2 * * ? *)  # 2 AM UTC daily
  Target: Lambda function ingestAllHandler

Rule 2:
  Schedule: cron(0 8,20 * * ? *)  # 8 AM and 8 PM UTC
  Target: Lambda function ingestPricingHandler
```

**Why:** Serverless, scales automatically, pay per execution.

---

## Monitoring & Alerting

### Check Last Ingestion Time

```bash
# See when data was last updated
jq '.metadata.lastUpdated' data-cache/cpus.json
jq '.metadata.lastUpdated' data-cache/gpus.json
jq '.metadata.lastUpdated' data-cache/prices-cpus.json
```

### Monitor Ingestion Logs

```bash
# Watch logs in real-time
tail -f data-cache/ingestion.log | jq .

# Count recent errors
grep '"level":"error"' data-cache/ingestion.log | wc -l

# Get latest error
tail -100 data-cache/ingestion.log | grep '"level":"error"' | tail -1 | jq .
```

### Alert on Failures

**Example: Send to Slack on failure**

Create `scripts/check-ingestion.sh`:

```bash
#!/bin/bash

CACHE_DIR="./data-cache"
MAX_AGE_HOURS=25  # Alert if data older than 25 hours

# Check CPU data age
CPUS_MTIME=$(stat -f%m "$CACHE_DIR/cpus.json" 2>/dev/null)
CURRENT_TIME=$(date +%s)
AGE_HOURS=$(( (CURRENT_TIME - CPUS_MTIME) / 3600 ))

if [ $AGE_HOURS -gt $MAX_AGE_HOURS ]; then
  curl -X POST $SLACK_WEBHOOK \
    -H 'Content-Type: application/json' \
    -d "{
      \"text\": \"⚠️ CPU data not updated for $AGE_HOURS hours\",
      \"channel\": \"#alerts\"
    }"
fi
```

Run from cron:

```bash
0 3 * * * /path/to/check-ingestion.sh
```

---

## Recommended Setup Summary

**For most users:**

- **Use Option 1 (Cron)** — Simple, standard, no dependencies
- Run `npm run ingest` daily at 2 AM
- Run `npm run ingest:prices` twice daily (8 AM, 8 PM)
- Check logs periodically: `tail -f data-cache/ingestion.log`

**For Node.js apps:**

- **Use Option 2 (node-schedule)** — Runs inside your app
- No external scheduler needed
- Logs integrated with app logs

**For Docker:**

- **Use Option 5 (Docker Compose)** — Ingestion service alongside API

**For Kubernetes:**

- **Use Option 4 (CronJob)** — Native Kubernetes approach

**For serverless:**

- **Use Option 6 (Lambda + EventBridge)** — AWS-native solution

---

## Testing Your Scheduler

Verify the scheduler is working:

```bash
# 1. Check cache is fresh
ls -l data-cache/

# 2. Check logs for recent ingestion
tail -20 data-cache/ingestion.log | jq '.message'

# 3. Manually trigger and check results
npm run ingest
echo "Exit code: $?"

# 4. Verify API reads updated data
curl http://localhost:3000/debug/cache-status \
  -H "Authorization: Bearer default-dev-key" | jq .
```

---

## Troubleshooting Schedules

**Cron not running?**

```bash
# Check if cron service is running
sudo systemctl status cron

# Verify your cron entry
crontab -l

# Check cron logs
grep CRON /var/log/syslog
```

**node-schedule not running?**

```bash
# Ensure package is installed
npm list node-schedule

# Check scheduler initialization in logs
grep "Scheduler initialized" /path/to/app.log

# Manually test
node -e "require('node-schedule').scheduleJob('* * * * *', () => console.log('works'))"
```

**Lambda not executing?**

```bash
# Check CloudWatch logs
aws logs tail /aws/lambda/ingest-all-handler --follow

# Test function manually
aws lambda invoke \
  --function-name ingest-all-handler \
  --payload '{}' \
  response.json && cat response.json
```

---

## Summary

Choose the scheduling method that fits your deployment:

| Method         | Effort | Dependencies | Best For                |
| -------------- | ------ | ------------ | ----------------------- |
| Cron           | ⭐     | None         | Simple servers          |
| node-schedule  | ⭐⭐   | npm package  | Node.js apps            |
| APScheduler    | ⭐⭐   | Python       | Multi-service           |
| Kubernetes     | ⭐⭐⭐ | K8s cluster  | Container orchestration |
| Lambda         | ⭐⭐   | AWS account  | Serverless              |
| Docker Compose | ⭐⭐   | Docker       | Local/Docker Swarm      |

All approaches log to `data-cache/ingestion.log` for monitoring and alerting.
