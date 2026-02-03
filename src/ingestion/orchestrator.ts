import { ingestCPUs } from "./fetchCPU";
import { ingestGPUs } from "./fetchGPU";
import { ingestPrices } from "./fetchPrices";
import { saveCache } from "./cache";
import { logInfo, logError } from "./logger";

/**
 * Scheduled ingestion orchestrator.
 * Coordinates fetching and caching of all component and price data.
 * Can be run manually or via cron job.
 */

export interface IngestionResult {
  success: boolean;
  cpuCount?: number;
  gpuCount?: number;
  cpuPricesCount?: number;
  gpuPricesCount?: number;
  timestamp: string;
  error?: string;
}

/**
 * Run complete data ingestion pipeline
 */
export async function runIngestion(): Promise<IngestionResult> {
  const startTime = Date.now();
  logInfo("=== Starting complete data ingestion ===");

  try {
    // Fetch and cache CPUs
    const cpus = await ingestCPUs();
    saveCache<any>("cpus.json", cpus, "curated-cpu-specs");

    // Fetch and cache GPUs
    const gpus = await ingestGPUs();
    saveCache<any>("gpus.json", gpus, "curated-gpu-specs");

    // Fetch and cache pricing data
    const prices = await ingestPrices();
    saveCache<any>("prices-cpus.json", prices.cpus, "aggregated-cpu-prices");
    saveCache<any>("prices-gpus.json", prices.gpus, "aggregated-gpu-prices");

    const elapsedSeconds = (Date.now() - startTime) / 1000;

    const result: IngestionResult = {
      success: true,
      cpuCount: cpus.length,
      gpuCount: gpus.length,
      cpuPricesCount: prices.cpus.length,
      gpuPricesCount: prices.gpus.length,
      timestamp: new Date().toISOString(),
    };

    logInfo(
      "=== Ingestion complete ===",
      result as unknown as Record<string, unknown>,
    );

    return result;
  } catch (error) {
    const result: IngestionResult = {
      success: false,
      timestamp: new Date().toISOString(),
      error: error instanceof Error ? error.message : String(error),
    };

    logError(
      "=== Ingestion failed ===",
      result as unknown as Record<string, unknown>,
    );
    return result;
  }
}

/**
 * Run only CPU ingestion (for targeted updates)
 */
export async function runCPUIngestion(): Promise<IngestionResult> {
  try {
    logInfo("Starting CPU-only ingestion");

    const cpus = await ingestCPUs();
    saveCache<any>("cpus.json", cpus, "curated-cpu-specs");

    const result: IngestionResult = {
      success: true,
      cpuCount: cpus.length,
      timestamp: new Date().toISOString(),
    };

    logInfo(
      "CPU ingestion complete",
      result as unknown as Record<string, unknown>,
    );
    return result;
  } catch (error) {
    const result: IngestionResult = {
      success: false,
      timestamp: new Date().toISOString(),
      error: error instanceof Error ? error.message : String(error),
    };

    logError(
      "CPU ingestion failed",
      result as unknown as Record<string, unknown>,
    );
    return result;
  }
}

/**
 * Run only GPU ingestion (for targeted updates)
 */
export async function runGPUIngestion(): Promise<IngestionResult> {
  try {
    logInfo("Starting GPU-only ingestion");

    const gpus = await ingestGPUs();
    saveCache<any>("gpus.json", gpus, "curated-gpu-specs");

    const result: IngestionResult = {
      success: true,
      gpuCount: gpus.length,
      timestamp: new Date().toISOString(),
    };

    logInfo(
      "GPU ingestion complete",
      result as unknown as Record<string, unknown>,
    );
    return result;
  } catch (error) {
    const result: IngestionResult = {
      success: false,
      timestamp: new Date().toISOString(),
      error: error instanceof Error ? error.message : String(error),
    };

    logError(
      "GPU ingestion failed",
      result as unknown as Record<string, unknown>,
    );
    return result;
  }
}

/**
 * Run only pricing ingestion (for targeted updates)
 */
export async function runPricingIngestion(): Promise<IngestionResult> {
  try {
    logInfo("Starting pricing-only ingestion");

    const prices = await ingestPrices();
    saveCache<any>("prices-cpus.json", prices.cpus, "aggregated-cpu-prices");
    saveCache<any>("prices-gpus.json", prices.gpus, "aggregated-gpu-prices");

    const result: IngestionResult = {
      success: true,
      cpuPricesCount: prices.cpus.length,
      gpuPricesCount: prices.gpus.length,
      timestamp: new Date().toISOString(),
    };

    logInfo(
      "Pricing ingestion complete",
      result as unknown as Record<string, unknown>,
    );
    return result;
  } catch (error) {
    const result: IngestionResult = {
      success: false,
      timestamp: new Date().toISOString(),
      error: error instanceof Error ? error.message : String(error),
    };

    logError(
      "Pricing ingestion failed",
      result as unknown as Record<string, unknown>,
    );
    return result;
  }
}
