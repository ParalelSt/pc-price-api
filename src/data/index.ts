import { CPU } from "../models/cpu";
import { GPU } from "../models/gpu";
import { loadCPUs, loadGPUs } from "../ingestion/loader";

/**
 * Data access layer for the API.
 * All component data is loaded from cache via the ingestion system.
 * No hardcoded data is used at runtime.
 */

export function findCPU(id: string): CPU | undefined {
  const cpus = loadCPUs();
  return cpus.find((cpu) => cpu.id === id);
}

export function findGPU(id: string): GPU | undefined {
  const gpus = loadGPUs();
  return gpus.find((gpu) => gpu.id === id);
}
