# Data Ingestion System

## Overview

The data ingestion system is a controlled, cached pipeline for fetching and normalizing component data (CPUs, GPUs, and prices). It separates data acquisition from API logic, ensuring:

- ✅ **No scraping on API requests** — Data is fetched separately and cached
- ✅ **Stable, readable code** — Explicit data fetching with clear normalization
- ✅ **Scheduled updates** — Manual or cron-based ingestion
- ✅ **Legally compliant** — Aggregated pricing, no raw scraping exposure
- ✅ **Testable and swappable** — Easy to change data sources later

## Architecture

```
┌─────────────────────┐
│  Data Sources       │
│ (CPU/GPU specs,    │
│  price feeds)       │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  Fetchers           │
│ (fetchCPU.ts, etc.) │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  Normalizers        │
│ (Standardize to     │
│  internal models)   │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  Cache Layer        │
│ (JSON files in      │
│  ./data-cache/)     │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  API Loaders        │
│ (loader.ts)         │
│ Read cache on startup
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  API Routes         │
│ (analyzeUpgrade,    │
│  pricing, etc.)     │
└─────────────────────┘
```

## Directory Structure

```
src/ingestion/
├── cache.ts           # Cache file management (save/load/clear)
├── logger.ts          # Logging for ingestion operations
├── normalizers.ts     # Data normalization (raw → internal model)
├── fetchCPU.ts        # CPU data ingestion
├── fetchGPU.ts        # GPU data ingestion
├── fetchPrices.ts     # Price data ingestion & aggregation
├── loader.ts          # API data loader (reads from cache)
├── orchestrator.ts    # Ingestion coordination
├── scheduler.ts       # Scheduling for periodic updates
└── index.ts           # Module exports

src/cli/
└── ingest.ts          # CLI command for manual ingestion

src/data/
├── index.ts           # Updated to use loader instead of hardcoded data
└── [cpu.ts, gpu.ts]   # Now unused (data comes from cache)

data-cache/           # Generated at runtime (not in git)
├── cpus.json          # Cached CPU data
├── gpus.json          # Cached GPU data
├── prices-cpus.json   # Cached CPU price aggregates
├── prices-gpus.json   # Cached GPU price aggregates
└── ingestion.log      # Ingestion operation log
```

## Usage

### Manual Ingestion

Fetch all data:

```bash
npm run ingest
```

Fetch CPU data only:

```bash
npm run ingest:cpus
```

Fetch GPU data only:

```bash
npm run ingest:gpus
```

Fetch pricing data only:

```bash
npm run ingest:prices
```

### Scheduled Ingestion (Development)

The `DataScheduler` class supports interval-based scheduling for development:

```typescript
import { DataScheduler } from "./ingestion/scheduler";

const scheduler = new DataScheduler();

// Schedule daily component updates
scheduler.scheduleCPUIngestion({ frequency: "daily", startOnInit: true });
scheduler.scheduleGPUIngestion({ frequency: "daily", startOnInit: true });

// Schedule twice-daily pricing updates
scheduler.schedulePricingIngestion({ frequency: "daily", startOnInit: true });

// Stop scheduling
scheduler.stop("all");
```

### Production Scheduling (Cron)

Recommended cron setup:

```bash
# Fetch component data daily at 2 AM
0 2 * * * cd /path/to/app && npm run ingest

# Fetch pricing twice daily at 8 AM and 8 PM
0 8,20 * * * cd /path/to/app && npm run ingest:prices
```

Using Node.js scheduler packages like `node-schedule`:

```typescript
const schedule = require("node-schedule");
const { runIngestion } = require("./ingestion/orchestrator");

// Component data: daily at 2 AM
schedule.scheduleJob("0 2 * * *", () => {
  runIngestion().catch(console.error);
});

// Pricing: twice daily at 8 AM and 8 PM
schedule.scheduleJob("0 8,20 * * *", () => {
  runPricingIngestion().catch(console.error);
});
```

## Data Flow

### CPU/GPU Data

1. **Fetch** → `fetchCPU.ts` / `fetchGPU.ts` retrieve curated spec data
2. **Normalize** → `normalizers.ts` standardizes to internal model
3. **Deduplicate & Sort** → Remove duplicates, sort by score
4. **Cache** → Save to `data-cache/cpus.json` or `data-cache/gpus.json`
5. **Load** → API calls `loadCPUs()` / `loadGPUs()` from `loader.ts` on startup
6. **Serve** → Routes read from in-memory cache (fast lookup)

### Pricing Data

1. **Fetch Snapshots** → `fetchPrices.ts` collects price data from sources
2. **Aggregate** → Calculate `min`, `max`, `avg` per component
3. **Cache Aggregates** → Save to `data-cache/prices-*.json`
4. **Serve** → API returns aggregates only (never raw listings)

## Ingestion Details

### CPU Data Source

Currently uses a **curated dataset** in `fetchCPU.ts`:

- Includes ~22 CPUs from AMD (Ryzen) and Intel (Core)
- Covers low, mid, high, and enthusiast tiers
- Data includes: name, cores, threads, socket, score, TDP, release year

To extend with new data:

1. Add entries to `CPU_DATASET` in `fetchCPU.ts`
2. Run `npm run ingest:cpus`
3. Data is automatically normalized and cached

### GPU Data Source

Currently uses a **curated dataset** in `fetchGPU.ts`:

- Includes ~26 GPUs from NVIDIA (GTX/RTX) and AMD (RX)
- Covers low, mid, high, and enthusiast tiers
- Data includes: name, VRAM, score, TDP, release year

To extend with new data:

1. Add entries to `GPU_DATASET` in `fetchGPU.ts`
2. Run `npm run ingest:gpus`
3. Data is automatically normalized and cached

### Pricing Data Source

Currently uses **mock data** in `fetchPrices.ts`:

- 8 CPU price snapshots, 7 GPU price snapshots
- Aggregated into min/max/avg values
- Updated with timestamps

To integrate real price feeds:

1. Replace mock data in `fetchPrices.ts` with actual API calls
2. Respect rate limits and robots.txt
3. Keep snapshot format consistent
4. Aggregation happens automatically

## Data Models

### CPU Model

```typescript
interface CPU extends BaseComponent {
  cores?: number;
  threads?: number;
  socket?: string;
}

interface BaseComponent {
  id: string;
  name: string;
  score: number; // 0-2000 (derived performance)
  tdp: number; // watts
  tier: "low" | "mid" | "high" | "enthusiast";
  released: number; // year
}
```

### GPU Model

```typescript
interface GPU extends BaseComponent {
  vramGb?: number;
}
```

### Pricing Model

```typescript
interface AggregatedPrice {
  componentId: string;
  componentName: string;
  componentType: "cpu" | "gpu";
  minPrice: number;
  maxPrice: number;
  avgPrice: number;
  snapshotCount: number;
  lastUpdated: string;
}
```

## Cache Management

### Save Cache

```typescript
import { saveCache } from "./ingestion/cache";

const cpus = [...];
saveCache("cpus.json", cpus, "source-name");
// → Saves with metadata (timestamp, source version)
```

### Load Cache

```typescript
import { loadCache } from "./ingestion/cache";

const cached = loadCache("cpus.json");
if (cached) {
  console.log(cached.metadata.lastUpdated);
  console.log(cached.data); // Array of CPUs
}
```

### Cache Metadata

Each cache file includes:

```json
{
  "metadata": {
    "lastUpdated": "2026-02-03T17:04:56.430Z",
    "source": "curated-cpu-specs",
    "version": "1.0"
  },
  "data": [...]
}
```

### Clear Cache

```typescript
import { clearCache, clearAllCache } from "./ingestion/cache";

clearCache("cpus.json"); // Clear one file
clearAllCache(); // Clear all cached data
```

## Logging

All ingestion operations are logged to `data-cache/ingestion.log`:

```json
{"timestamp":"2026-02-03T17:04:56.429Z","level":"info","message":"=== Starting complete data ingestion ==="}
{"timestamp":"2026-02-03T17:04:56.430Z","level":"info","message":"Successfully ingested CPUs","details":{"count":22,...}}
```

Get last update time:

```typescript
import { getLastUpdateTime } from "./ingestion/logger";

const lastCPUUpdate = getLastUpdateTime("CPUs");
console.log(`Last CPU update: ${lastCPUUpdate}`);
```

## API Integration

### Check Cache Status

```bash
curl -X GET http://localhost:3000/debug/cache-status \
  -H "Authorization: Bearer default-dev-key"
```

Response:

```json
{
  "cacheStatus": {
    "cpus": { "cached": true, "count": 22 },
    "gpus": { "cached": true, "count": 26 }
  },
  "message": "Data is loaded from local cache. Run npm run ingest to update."
}
```

### Check Models

```bash
curl -X GET http://localhost:3000/debug/models \
  -H "Authorization: Bearer default-dev-key"
```

Response:

```json
{
  "cpus": 22,
  "gpus": 26
}
```

## Testing the System

1. **Start API:**

   ```bash
   npm run dev
   ```

2. **Run full ingestion:**

   ```bash
   npm run ingest
   ```

3. **Verify cache was created:**

   ```bash
   ls -lah data-cache/
   ```

4. **Check cache contents:**

   ```bash
   cat data-cache/cpus.json | jq '.data | length'
   ```

5. **Test API with cached data:**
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

## Adding a New Data Source

### Example: Add CPU Data from CSV File

1. Create fetcher:

```typescript
// src/ingestion/fetchCPUFromCSV.ts
import { readFileSync } from "fs";
import { parse } from "csv-parse"; // or any CSV parser

export async function ingestCPUsFromCSV(filePath: string): Promise<CPU[]> {
  const csv = readFileSync(filePath, "utf-8");
  const records = parse(csv);

  return records.map((row) =>
    normalizeCPU({
      name: row.name,
      cores: parseInt(row.cores),
      score: parseInt(row.score),
      // ...
    }),
  );
}
```

2. Call from orchestrator:

```typescript
// src/ingestion/orchestrator.ts
const cpus = await ingestCPUsFromCSV("./data/cpus.csv");
saveCache("cpus.json", cpus, "cpu-csv");
```

3. Run ingestion:

```bash
npm run ingest
```

## Troubleshooting

### No cache files created

- Check `data-cache/` directory exists
- Run `npm run ingest` with verbose output
- Check `data-cache/ingestion.log` for errors

### API says "no cached data"

- Run `npm run ingest` before starting the API
- Cache files must exist in `data-cache/` before API startup
- If ingestion fails, check logs: `cat data-cache/ingestion.log`

### Stale pricing data

- Run `npm run ingest:prices` or schedule it daily
- Verify date in cache metadata: `jq '.metadata.lastUpdated' data-cache/prices-cpus.json`

### Memory usage high

- Cache is loaded once at startup, stays in memory
- For very large datasets, implement pagination or streaming
- Current setup handles ~50 CPUs + 50 GPUs comfortably

## Best Practices

1. ✅ **Run ingestion on schedule** — Don't leave data stale
2. ✅ **Monitor ingestion logs** — Check for failures
3. ✅ **Version cache format** — Bump version in metadata if schema changes
4. ✅ **Test ingestion separately** — Don't let API depend on real-time fetching
5. ✅ **Deduplicate data** — Remove duplicates before caching
6. ✅ **Normalize performance scores** — Use consistent scale (0-2000)
7. ✅ **Log all operations** — Track when data was last updated
8. ✅ **Aggregate, never expose raw** — Only serve aggregated pricing

## Future Enhancements

- [ ] Database backend (PostgreSQL/MongoDB) instead of JSON files
- [ ] Delta updates (only re-fetch changed components)
- [ ] Real price feed integration (retailer APIs)
- [ ] Performance score ML model (instead of curated values)
- [ ] Component specifications from public APIs (CPUz, GPU-Z)
- [ ] Historical price tracking for trend analysis
- [ ] API endpoint to manually trigger ingestion
- [ ] Data validation schema (Zod/Joi)
