import { CPU } from "../models/cpu";
import { GPU } from "../models/gpu";
import { loadCache } from "./cache";
import { logInfo, logWarning } from "./logger";

/**
 * Data loading module for the API.
 * Loads cached, normalized component data.
 * API logic reads ONLY from these functions.
 */

let cpuCache: CPU[] | null = null;
let gpuCache: GPU[] | null = null;

/**
 * Load CPUs from cache.
 * Called once on API startup.
 */
export function loadCPUs(): CPU[] {
  // Return in-memory cache if available
  if (cpuCache) {
    return cpuCache;
  }

  // Try to load from file cache
  const cached = loadCache<CPU>("cpus.json");

  if (cached && cached.data.length > 0) {
    cpuCache = cached.data;
    logInfo("Loaded CPUs from cache", {
      count: cpuCache.length,
      lastUpdated: cached.metadata.lastUpdated,
    });
    return cpuCache;
  }

  // Fallback: return empty array (should not happen in production)
  logWarning("No cached CPU data found. Run npm run ingest to fetch data.");
  return [];
}

/**
 * Load GPUs from cache.
 * Called once on API startup.
 */
export function loadGPUs(): GPU[] {
  // Return in-memory cache if available
  if (gpuCache) {
    return gpuCache;
  }

  // Try to load from file cache
  const cached = loadCache<GPU>("gpus.json");

  if (cached && cached.data.length > 0) {
    gpuCache = cached.data;
    logInfo("Loaded GPUs from cache", {
      count: gpuCache.length,
      lastUpdated: cached.metadata.lastUpdated,
    });
    return gpuCache;
  }

  // Fallback: return empty array
  logWarning("No cached GPU data found. Run npm run ingest to fetch data.");
  return [];
}

/**
 * Reload caches (useful for testing or hot reloading)
 */
export function reloadCaches(): void {
  cpuCache = null;
  gpuCache = null;
}

/**
 * Get cache status (for debugging)
 */
export function getCacheStatus(): {
  cpus: { cached: boolean; count: number };
  gpus: { cached: boolean; count: number };
} {
  return {
    cpus: { cached: cpuCache !== null, count: cpuCache?.length ?? 0 },
    gpus: { cached: gpuCache !== null, count: gpuCache?.length ?? 0 },
  };
}
