# Data Ingestion Quick Start

## TL;DR

The API no longer uses hardcoded JSON files. Instead, it:

1. **Fetches** component data from curated sources
2. **Normalizes** it into standardized models
3. **Caches** it locally as JSON
4. **Loads** from cache on startup (fast, no network calls)

## Get Started (5 minutes)

### 1. Run Data Ingestion

```bash
npm run ingest
```

This fetches and caches:

- 22 CPUs (AMD + Intel)
- 26 GPUs (NVIDIA + AMD)
- Price aggregates for each

Output:

```
✓ Cached 22 items to cpus.json
✓ Cached 26 items to gpus.json
✓ Cached 3 items to prices-cpus.json
✓ Cached 3 items to prices-gpus.json
```

### 2. Start the API

```bash
npm run dev
```

The API now reads from `data-cache/` instead of hardcoded files.

### 3. Test

```bash
curl -X POST http://localhost:3000/upgrade/analyze \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer default-dev-key" \
  -d '{
    "cpuId": "amd-ryzen-5-3600",
    "gpuId": "gtx-1660",
    "useCase": "gaming",
    "resolution": "1440p",
    "ramGb": 16
  }'
```

Check cache status:

```bash
curl -H "Authorization: Bearer default-dev-key" \
  http://localhost:3000/debug/cache-status | jq .
```

Expected:

```json
{
  "cacheStatus": {
    "cpus": { "cached": true, "count": 22 },
    "gpus": { "cached": true, "count": 26 }
  }
}
```

## Commands

| Command                 | What it does                        |
| ----------------------- | ----------------------------------- |
| `npm run ingest`        | Fetch all data (CPUs, GPUs, prices) |
| `npm run ingest:cpus`   | Fetch CPU data only                 |
| `npm run ingest:gpus`   | Fetch GPU data only                 |
| `npm run ingest:prices` | Fetch pricing data only             |

## Cache Location

All cached data is in `data-cache/` (generated at runtime):

```
data-cache/
├── cpus.json          # CPU component data
├── gpus.json          # GPU component data
├── prices-cpus.json   # Aggregated CPU prices (min/max/avg)
├── prices-gpus.json   # Aggregated GPU prices (min/max/avg)
└── ingestion.log      # Operation log
```

## Key Design Decisions

✅ **No scraping on API requests** — Data is fetched separately

✅ **Scheduled updates** — Run ingestion once per day (or more)

✅ **Clean separation** — Fetching ≠ API logic

✅ **Legally safe** — Only aggregated pricing exposed

✅ **Extensible** — Easy to add new data sources

## How It Works

```
1. npm run ingest
   ↓
2. Fetch data from sources (fetchCPU.ts, fetchGPU.ts, etc.)
   ↓
3. Normalize to internal models (normalizers.ts)
   ↓
4. Cache as JSON (cache.ts)
   ↓
5. npm run dev (API starts)
   ↓
6. loader.ts reads from cache on startup
   ↓
7. API requests read from in-memory cache (fast)
```

## Scheduling Updates

### Development (with `node-schedule`)

```bash
npm install node-schedule
```

```typescript
// In server.ts or a separate scheduler module
import schedule from "node-schedule";
import { runIngestion } from "./ingestion/orchestrator";

// Component data: daily at 2 AM
schedule.scheduleJob("0 2 * * *", async () => {
  console.log("Running scheduled ingestion...");
  await runIngestion();
});

// Pricing: twice daily at 8 AM and 8 PM
schedule.scheduleJob("0 8,20 * * *", async () => {
  console.log("Running pricing ingestion...");
  await runPricingIngestion();
});
```

### Production (with cron)

```bash
# Add to crontab
0 2 * * * cd /path/to/app && npm run ingest
0 8,20 * * * cd /path/to/app && npm run ingest:prices
```

## Adding New Components

### Add a CPU

Edit `src/ingestion/fetchCPU.ts`:

```typescript
const CPU_DATASET = [
  // existing CPUs...
  {
    name: "Intel Core i9-14900K",
    cores: 24,
    threads: 32,
    socket: "LGA1700",
    score: 1900,
    tdp: 125,
    released: 2024,
  },
];
```

Then:

```bash
npm run ingest:cpus
```

### Add a GPU

Edit `src/ingestion/fetchGPU.ts`:

```typescript
const GPU_DATASET = [
  // existing GPUs...
  {
    name: "RTX 5090",
    vramGb: 32,
    score: 2000,
    tdp: 600,
    released: 2025,
  },
];
```

Then:

```bash
npm run ingest:gpus
```

## Troubleshooting

### "No cached data found"

```bash
npm run ingest
npm run dev
```

Ingestion must run before the API starts.

### Cache is outdated

```bash
npm run ingest
# API will auto-reload on next request (in dev mode)
```

### See what's cached

```bash
# Count CPUs
jq '.data | length' data-cache/cpus.json

# List all CPUs
jq '.data[].name' data-cache/cpus.json

# Check when data was last updated
jq '.metadata.lastUpdated' data-cache/cpus.json
```

## File Changes

Updated/created files:

- ✅ `src/ingestion/` — New directory with all ingestion modules
- ✅ `src/data/index.ts` — Now reads from cache, not hardcoded files
- ✅ `src/routes/debug.ts` — Added cache-status endpoint
- ✅ `src/cli/ingest.ts` — New CLI command
- ✅ `package.json` — Added `npm run ingest*` scripts
- ✅ `docs/DATA_INGESTION.md` — Full documentation

## Next Steps

1. ✅ Run `npm run ingest` once
2. ✅ Test API with `npm run dev`
3. ✅ Set up scheduling (cron or node-schedule)
4. ✅ Read `docs/DATA_INGESTION.md` for advanced usage

---

For questions or more details, see [DATA_INGESTION.md](DATA_INGESTION.md).
