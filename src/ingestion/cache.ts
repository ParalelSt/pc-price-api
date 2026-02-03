import * as fs from "fs";
import * as path from "path";

/**
 * Cache management system for ingested component data.
 * Stores normalized CPU, GPU, and pricing data locally as JSON.
 */

const CACHE_DIR = path.join(process.cwd(), "data-cache");

export interface CacheMetadata {
  lastUpdated: string;
  source: string;
  version: string;
}

export interface CachedData<T> {
  metadata: CacheMetadata;
  data: T[];
}

/**
 * Ensure cache directory exists
 */
export function ensureCacheDir(): void {
  if (!fs.existsSync(CACHE_DIR)) {
    fs.mkdirSync(CACHE_DIR, { recursive: true });
  }
}

/**
 * Save data to cache file
 */
export function saveCache<T>(
  filename: string,
  data: T[],
  source: string,
): void {
  ensureCacheDir();

  const cacheFile = path.join(CACHE_DIR, filename);
  const cached: CachedData<T> = {
    metadata: {
      lastUpdated: new Date().toISOString(),
      source,
      version: "1.0",
    },
    data,
  };

  fs.writeFileSync(cacheFile, JSON.stringify(cached, null, 2));
  console.log(`✓ Cached ${data.length} items to ${filename}`);
}

/**
 * Load data from cache file
 */
export function loadCache<T>(filename: string): CachedData<T> | null {
  ensureCacheDir();

  const cacheFile = path.join(CACHE_DIR, filename);

  if (!fs.existsSync(cacheFile)) {
    return null;
  }

  const raw = fs.readFileSync(cacheFile, "utf-8");
  return JSON.parse(raw) as CachedData<T>;
}

/**
 * Get cache file metadata (creation time, last modified)
 */
export function getCacheMetadata(filename: string): {
  exists: boolean;
  lastUpdated?: string;
  ageMinutes?: number;
} {
  ensureCacheDir();

  const cacheFile = path.join(CACHE_DIR, filename);

  if (!fs.existsSync(cacheFile)) {
    return { exists: false };
  }

  const stats = fs.statSync(cacheFile);
  const ageMs = Date.now() - stats.mtimeMs;
  const ageMinutes = Math.floor(ageMs / (1000 * 60));

  const cached = loadCache(filename);
  const lastUpdated = cached?.metadata.lastUpdated;

  return { exists: true, lastUpdated, ageMinutes };
}

/**
 * Clear cache for a specific file
 */
export function clearCache(filename: string): void {
  ensureCacheDir();

  const cacheFile = path.join(CACHE_DIR, filename);

  if (fs.existsSync(cacheFile)) {
    fs.unlinkSync(cacheFile);
    console.log(`✓ Cleared cache: ${filename}`);
  }
}

/**
 * Clear all cached data
 */
export function clearAllCache(): void {
  ensureCacheDir();

  const files = fs.readdirSync(CACHE_DIR);
  files.forEach((file) => {
    fs.unlinkSync(path.join(CACHE_DIR, file));
  });

  console.log(`✓ Cleared all cached data`);
}

/**
 * List all cache files
 */
export function listCacheFiles(): string[] {
  ensureCacheDir();

  return fs.readdirSync(CACHE_DIR);
}
