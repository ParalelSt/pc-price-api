import { CPU } from "../models/cpu";
import { GPU } from "../models/gpu";

/**
 * Normalize raw data into CPU model
 */
export function normalizeCPU(raw: {
  id?: string;
  name: string;
  cores?: number;
  threads?: number;
  socket?: string;
  score?: number;
  tdp?: number;
  released?: number;
}): CPU {
  return {
    id: raw.id || raw.name.toLowerCase().replace(/\s+/g, "-"),
    name: raw.name,
    cores: raw.cores,
    threads: raw.threads,
    socket: raw.socket,
    score: raw.score || 500, // default fallback
    tdp: raw.tdp || 65, // default fallback
    released: raw.released || new Date().getFullYear(),
    tier: calculateCpuTier(raw.score || 500),
  };
}

/**
 * Normalize raw data into GPU model
 */
export function normalizeGPU(raw: {
  id?: string;
  name: string;
  vramGb?: number;
  score?: number;
  tdp?: number;
  released?: number;
}): GPU {
  return {
    id: raw.id || raw.name.toLowerCase().replace(/\s+/g, "-"),
    name: raw.name,
    vramGb: raw.vramGb,
    score: raw.score || 400, // default fallback
    tdp: raw.tdp || 120, // default fallback
    released: raw.released || new Date().getFullYear(),
    tier: calculateGpuTier(raw.score || 400),
  };
}

/**
 * Determine CPU tier based on performance score
 */
function calculateCpuTier(
  score: number,
): "low" | "mid" | "high" | "enthusiast" {
  if (score < 300) return "low";
  if (score < 600) return "mid";
  if (score < 900) return "high";
  return "enthusiast";
}

/**
 * Determine GPU tier based on performance score
 */
function calculateGpuTier(
  score: number,
): "low" | "mid" | "high" | "enthusiast" {
  if (score < 300) return "low";
  if (score < 600) return "mid";
  if (score < 900) return "high";
  return "enthusiast";
}

/**
 * Deduplicate components by name
 */
export function deduplicateByName<T extends { name: string }>(items: T[]): T[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    if (seen.has(item.name)) return false;
    seen.add(item.name);
    return true;
  });
}

/**
 * Sort components by performance score (descending)
 */
export function sortByScore<T extends { score: number }>(items: T[]): T[] {
  return [...items].sort((a, b) => b.score - a.score);
}
