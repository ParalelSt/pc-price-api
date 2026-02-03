import { logInfo, logError } from "./logger";

/**
 * Price intelligence ingestion system.
 * Fetches and aggregates price snapshots for components.
 * API only serves aggregated data (min, max, avg), never raw listings.
 */

export interface PriceSnapshot {
  componentId: string;
  componentName: string;
  componentType: "cpu" | "gpu"; // or "ram", "psu" in future
  price: number; // in USD
  source: string;
  timestamp: string;
}

export interface AggregatedPrice {
  componentId: string;
  componentName: string;
  componentType: "cpu" | "gpu";
  minPrice: number;
  maxPrice: number;
  avgPrice: number;
  snapshotCount: number;
  lastUpdated: string;
}

/**
 * Mock price data for demonstration.
 * In production, this would fetch from multiple retailer APIs or price aggregators.
 * We aggregate and cache snapshots, then serve aggregates only.
 */
const MOCK_CPU_PRICES = [
  { name: "AMD Ryzen 5 3600", source: "retailer-a", price: 180 },
  { name: "AMD Ryzen 5 3600", source: "retailer-b", price: 185 },
  { name: "AMD Ryzen 5 3600", source: "retailer-c", price: 175 },
  { name: "AMD Ryzen 5 5600", source: "retailer-a", price: 220 },
  { name: "AMD Ryzen 5 5600", source: "retailer-b", price: 225 },
  { name: "Intel Core i5-12400", source: "retailer-a", price: 210 },
  { name: "Intel Core i5-12400", source: "retailer-b", price: 215 },
  { name: "Intel Core i5-12400", source: "retailer-c", price: 200 },
];

const MOCK_GPU_PRICES = [
  { name: "GTX 1660", source: "retailer-a", price: 220 },
  { name: "GTX 1660", source: "retailer-b", price: 225 },
  { name: "RTX 3060", source: "retailer-a", price: 320 },
  { name: "RTX 3060", source: "retailer-b", price: 325 },
  { name: "RTX 3060", source: "retailer-c", price: 315 },
  { name: "RTX 3070", source: "retailer-a", price: 490 },
  { name: "RTX 3070", source: "retailer-b", price: 500 },
];

/**
 * Fetch price snapshots from configured sources.
 * This is a mock implementation. In production, you would:
 * 1. Query multiple retailer APIs (Amazon, Newegg, B&H Photo, etc.)
 * 2. Parse structured data from price aggregator APIs
 * 3. Respect rate limits and robots.txt
 * 4. Store raw snapshots with timestamp
 */
export async function fetchPriceSnapshots(
  componentType: "cpu" | "gpu",
): Promise<PriceSnapshot[]> {
  try {
    logInfo(`Fetching price snapshots for ${componentType}`);

    const snapshots: PriceSnapshot[] = [];
    const mockPrices =
      componentType === "cpu" ? MOCK_CPU_PRICES : MOCK_GPU_PRICES;

    const now = new Date().toISOString();

    for (const mock of mockPrices) {
      snapshots.push({
        componentId: mock.name.toLowerCase().replace(/\s+/g, "-"),
        componentName: mock.name,
        componentType,
        price: mock.price,
        source: mock.source,
        timestamp: now,
      });
    }

    logInfo(`Fetched ${snapshots.length} price snapshots for ${componentType}`);
    return snapshots;
  } catch (error) {
    logError(`Failed to fetch price snapshots for ${componentType}`, {
      error: error instanceof Error ? error.message : String(error),
    });
    throw error;
  }
}

/**
 * Aggregate price snapshots into min/max/avg data.
 * This is what the API serves to clients.
 * Raw snapshots are stored internally for history/analytics.
 */
export function aggregatePrices(snapshots: PriceSnapshot[]): AggregatedPrice[] {
  if (snapshots.length === 0) {
    return [];
  }

  // Group by component
  const grouped = new Map<string, PriceSnapshot[]>();

  for (const snapshot of snapshots) {
    const key = snapshot.componentId;
    if (!grouped.has(key)) {
      grouped.set(key, []);
    }
    grouped.get(key)!.push(snapshot);
  }

  // Calculate aggregates
  const aggregated: AggregatedPrice[] = [];

  for (const [componentId, componentSnapshots] of grouped) {
    const prices = componentSnapshots.map((s) => s.price);
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    const avgPrice =
      Math.round((prices.reduce((a, b) => a + b, 0) / prices.length) * 100) /
      100;

    aggregated.push({
      componentId,
      componentName: componentSnapshots[0].componentName,
      componentType: componentSnapshots[0].componentType,
      minPrice,
      maxPrice,
      avgPrice,
      snapshotCount: componentSnapshots.length,
      lastUpdated: new Date().toISOString(),
    });
  }

  return aggregated;
}

/**
 * Ingest all price data (CPUs + GPUs)
 */
export async function ingestPrices(): Promise<{
  cpus: AggregatedPrice[];
  gpus: AggregatedPrice[];
}> {
  try {
    logInfo("Starting price data ingestion");

    const cpuSnapshots = await fetchPriceSnapshots("cpu");
    const gpuSnapshots = await fetchPriceSnapshots("gpu");

    const cpuPrices = aggregatePrices(cpuSnapshots);
    const gpuPrices = aggregatePrices(gpuSnapshots);

    logInfo("Successfully ingested prices", {
      cpuCount: cpuPrices.length,
      gpuCount: gpuPrices.length,
      totalSnapshots: cpuSnapshots.length + gpuSnapshots.length,
    });

    return {
      cpus: cpuPrices,
      gpus: gpuPrices,
    };
  } catch (error) {
    logError("Failed to ingest prices", {
      error: error instanceof Error ? error.message : String(error),
    });
    throw error;
  }
}
