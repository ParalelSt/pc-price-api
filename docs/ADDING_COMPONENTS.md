# Adding New CPU/GPU Data

Quick guide for extending the component dataset.

## Adding CPUs

### Step 1: Edit `src/ingestion/fetchCPU.ts`

Find the `CPU_DATASET` array and add your CPU:

```typescript
const CPU_DATASET = [
  // existing CPUs...
  {
    name: "Intel Core i9-14900K",
    cores: 24,
    threads: 32,
    socket: "LGA1700",
    score: 1950, // Performance score (0-2000 scale)
    tdp: 125, // Power draw in watts
    released: 2024, // Release year
  },
  // ... more CPUs
];
```

### Step 2: Determine Performance Score

Use this rough guide (0-2000 scale):

**Budget (200-350):**

- i3-10100, R3-3100

**Mid-Range (400-700):**

- i5-12400, R5-5600, i7-11700

**High-End (750-1100):**

- i7-13700, R7-7700X

**Enthusiast (1100+):**

- i9-13900K, R9-7950X

Reference: Compare to existing CPUs in the dataset.

### Step 3: Run Ingestion

```bash
npm run ingest:cpus
```

### Step 4: Verify

```bash
# Check CPU was added
jq '.data[] | select(.name | contains("14900"))' data-cache/cpus.json

# Count total CPUs
jq '.data | length' data-cache/cpus.json
```

---

## Adding GPUs

### Step 1: Edit `src/ingestion/fetchGPU.ts`

Find the `GPU_DATASET` array and add your GPU:

```typescript
const GPU_DATASET = [
  // existing GPUs...
  {
    name: "RTX 5090",
    vramGb: 32,
    score: 2000, // Performance score (0-2000 scale)
    tdp: 600, // Power draw in watts
    released: 2025, // Release year
  },
  // ... more GPUs
];
```

### Step 2: Determine Performance Score

Use this rough guide (0-2000 scale):

**Budget (150-350):**

- GTX 1050 Ti, RX 6500 XT

**Mid-Range (350-750):**

- GTX 1660, RTX 3060, RX 6700 XT

**High-End (750-1100):**

- RTX 3070 Ti, RX 6800 XT

**Enthusiast (1100+):**

- RTX 4090, RX 7900 XTX

Reference: Compare to existing GPUs in the dataset.

### Step 3: Run Ingestion

```bash
npm run ingest:gpus
```

### Step 4: Verify

```bash
# Check GPU was added
jq '.data[] | select(.name | contains("5090"))' data-cache/gpus.json

# Count total GPUs
jq '.data | length' data-cache/gpus.json
```

---

## Bulk Adding Components

### Add Multiple CPUs at Once

```typescript
// In CPU_DATASET
const CPU_DATASET = [
  // ... existing CPUs ...

  // Add new Ryzen 7000 series
  {
    name: "AMD Ryzen 7 9700X",
    cores: 8,
    threads: 16,
    socket: "AM5",
    score: 1100,
    tdp: 105,
    released: 2024,
  },
  {
    name: "AMD Ryzen 7 9700X3D",
    cores: 8,
    threads: 16,
    socket: "AM5",
    score: 1200,
    tdp: 120,
    released: 2024,
  },
  // ... more CPUs
];
```

### Add Multiple GPUs at Once

```typescript
// In GPU_DATASET
const GPU_DATASET = [
  // ... existing GPUs ...

  // Add new RTX series
  {
    name: "RTX 6000 Ada",
    vramGb: 48,
    score: 1800,
    tdp: 560,
    released: 2023,
  },
  {
    name: "RTX 5880 Ada",
    vramGb: 48,
    score: 1700,
    tdp: 500,
    released: 2023,
  },
  // ... more GPUs
];
```

Then run:

```bash
npm run ingest
```

---

## Data from External Sources

### Convert CSV to JSON

If you have component data in CSV format:

Create a script to import:

```typescript
// scripts/import-csv.ts
import * as fs from "fs";
import * as csv from "csv-parse";
import { normalizeCPU } from "../src/ingestion/normalizers";
import { saveCache } from "../src/ingestion/cache";

async function importCPUsFromCSV(filePath: string) {
  const data = fs.readFileSync(filePath, "utf-8");

  const rows = data.split("\n").slice(1); // Skip header
  const cpus = rows
    .filter((row) => row.trim())
    .map((row) => {
      const [name, cores, threads, socket, score, tdp, released] =
        row.split(",");
      return normalizeCPU({
        name: name.trim(),
        cores: parseInt(cores),
        threads: parseInt(threads),
        socket: socket.trim(),
        score: parseInt(score),
        tdp: parseInt(tdp),
        released: parseInt(released),
      });
    });

  saveCache("cpus.json", cpus, "csv-import");
  console.log(`Imported ${cpus.length} CPUs from ${filePath}`);
}

// Run: ts-node scripts/import-csv.ts data/cpus.csv
importCPUsFromCSV(process.argv[2]);
```

Usage:

```bash
ts-node scripts/import-csv.ts data/cpus.csv
```

### Scrape from Public Tables

For reference-only data (not real-time):

```typescript
// src/ingestion/fetchCPUFromTechPowerUp.ts
import * as https from "https";
import { parseHTML } from "some-html-parser";
import { normalizeCPU } from "./normalizers";

export async function ingestCPUsFromTechPowerUp(): Promise<CPU[]> {
  // Fetch static reference page (not per-request)
  const html = await fetchURL("https://cpubenchmark.net/...");

  // Parse table rows
  const rows = parseHTML(html).querySelectorAll("tr");

  const cpus = rows.map((row) => {
    const [name, cores, threads, score, tdp] = row.textContent.split("\t");
    return normalizeCPU({
      name: name.trim(),
      cores: parseInt(cores),
      threads: parseInt(threads),
      score: parseInt(score),
      tdp: parseInt(tdp),
    });
  });

  return cpus;
}
```

**Important:** Only use for static reference pages, not per-request scraping.

---

## Performance Score Guide

### How Scores Are Calculated

Current scores are **curated** based on:

- Synthetic benchmarks (Cinebench, GFXBench, etc.)
- Real-world gaming performance
- Relative positioning within each generation

### Score Scale

```
0-200     : Entry-level / Streaming only
200-400   : Budget gaming (1080p low settings)
400-700   : Mid-range gaming (1440p medium-high)
700-1000  : High-end gaming (1440p ultra, 4K medium)
1000-1500 : Enthusiast / 4K high/ultra
1500+     : Flagship / Professional workstations
```

### Updating Scores

If you want to recalibrate scores based on new benchmarks:

1. **Create a mapping file** (`data/performance-scores.json`):

```json
{
  "cpus": {
    "amd-ryzen-5-3600": 520,
    "intel-core-i5-12400": 780
    // ... all CPUs with new scores
  },
  "gpus": {
    "gtx-1660": 390,
    "rtx-3060": 620
    // ... all GPUs with new scores
  }
}
```

2. **Update normalizers.ts** to use the mapping:

```typescript
import scores from "../data/performance-scores.json";

export function normalizeCPU(raw: any): CPU {
  const score = scores.cpus[raw.id] || raw.score || 500;
  // ... rest of normalization
}
```

3. **Re-ingest**:

```bash
npm run ingest
```

---

## Validation Before Adding

Checklist before adding a new component:

- [ ] **Name** — Clear, standard marketing name
- [ ] **Cores/Threads** (CPUs) — Correct for the model
- [ ] **VRAM** (GPUs) — Correct capacity
- [ ] **TDP** — Power draw in watts
- [ ] **Release Year** — Year of launch
- [ ] **Score** — Reasonable compared to existing entries
- [ ] **Socket/Interface** — Correct connector type (if applicable)
- [ ] **Uniqueness** — Not a duplicate of existing entry

---

## Common Mistakes

❌ **Wrong performance score**

- Solution: Compare to 2-3 similar components in the dataset

❌ **Inconsistent naming**

- Solution: Use exact official product name

❌ **Missing core/thread info**

- Solution: Leave as `undefined` if unknown (better than wrong)

❌ **Typos in specs**

- Solution: Double-check official specs

❌ **Adding duplicates**

- Solution: Check existing data first

```bash
jq '.data[] | select(.name | contains("RTX 4090"))' data-cache/gpus.json
```

---

## Extending with Real-Time Data

Once you want to move beyond curated data:

### Option 1: Integrate TechPowerUp API

```typescript
// src/ingestion/fetchFromTechPowerUp.ts
export async function fetchCPUs() {
  // Use TechPowerUp's public spec database
  const response = await fetch("https://api.techpowerup.com/cpu/...");
  const data = await response.json();

  return data.map((cpu) =>
    normalizeCPU({
      name: cpu.name,
      cores: cpu.cores,
      // ... normalize each field
    }),
  );
}
```

### Option 2: Integrate CPU-Z Database

```typescript
// Requires licensed access or data sharing agreement
// Not recommended for public use without permission
```

### Option 3: Use WikiChip (Community Database)

```typescript
// WikiChip has public pages, but scraping requires careful
// rate limiting and cache management
```

---

## Summary

1. **Edit** `fetchCPU.ts` or `fetchGPU.ts` to add entries
2. **Run** `npm run ingest:cpus` or `npm run ingest:gpus`
3. **Verify** data was cached: `jq '.data | length' data-cache/*.json`
4. **Test** API still works: `npm run dev` + test request

For bulk imports or automation, create custom scripts in `scripts/` and integrate with the ingestion pipeline.
