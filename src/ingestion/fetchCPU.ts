import { CPU } from "../models/cpu";
import { normalizeCPU, deduplicateByName, sortByScore } from "./normalizers";
import { logInfo, logError } from "./logger";

/**
 * CPU data ingestion from stable public sources.
 * Uses curated CPU specification data that doesn't require scraping.
 */

/**
 * Curated CPU dataset from public specifications.
 * Source: Common knowledge of CPU specs (no scraping).
 * This is a starter dataset that can be extended.
 */
const CPU_DATASET = [
  // Budget CPUs (low tier)
  {
    name: "AMD Ryzen 3 3100",
    cores: 4,
    threads: 8,
    socket: "AM4",
    score: 280,
    tdp: 65,
    released: 2020,
  },
  {
    name: "Intel Core i3-10100",
    cores: 4,
    threads: 8,
    socket: "LGA1200",
    score: 270,
    tdp: 65,
    released: 2020,
  },

  // Mid-range CPUs (mid tier)
  {
    name: "AMD Ryzen 5 3600",
    cores: 6,
    threads: 12,
    socket: "AM4",
    score: 520,
    tdp: 65,
    released: 2019,
  },
  {
    name: "AMD Ryzen 5 5600",
    cores: 6,
    threads: 12,
    socket: "AM4",
    score: 680,
    tdp: 65,
    released: 2021,
  },
  {
    name: "AMD Ryzen 5 5600X",
    cores: 6,
    threads: 12,
    socket: "AM4",
    score: 720,
    tdp: 105,
    released: 2020,
  },
  {
    name: "Intel Core i5-10400",
    cores: 6,
    threads: 12,
    socket: "LGA1200",
    score: 500,
    tdp: 65,
    released: 2020,
  },
  {
    name: "Intel Core i5-11400",
    cores: 6,
    threads: 12,
    socket: "LGA1200",
    score: 620,
    tdp: 65,
    released: 2021,
  },
  {
    name: "Intel Core i5-12400",
    cores: 6,
    threads: 12,
    socket: "LGA1700",
    score: 780,
    tdp: 65,
    released: 2022,
  },
  {
    name: "Intel Core i5-13400",
    cores: 10,
    threads: 16,
    socket: "LGA1700",
    score: 950,
    tdp: 65,
    released: 2022,
  },

  // High-end CPUs (high tier)
  {
    name: "AMD Ryzen 7 3700X",
    cores: 8,
    threads: 16,
    socket: "AM4",
    score: 650,
    tdp: 105,
    released: 2019,
  },
  {
    name: "AMD Ryzen 7 5800X",
    cores: 8,
    threads: 16,
    socket: "AM4",
    score: 880,
    tdp: 105,
    released: 2020,
  },
  {
    name: "AMD Ryzen 7 7700X",
    cores: 8,
    threads: 16,
    socket: "AM5",
    score: 1200,
    tdp: 105,
    released: 2022,
  },
  {
    name: "Intel Core i7-10700K",
    cores: 8,
    threads: 16,
    socket: "LGA1200",
    score: 750,
    tdp: 95,
    released: 2020,
  },
  {
    name: "Intel Core i7-12700K",
    cores: 12,
    threads: 20,
    socket: "LGA1700",
    score: 1100,
    tdp: 125,
    released: 2021,
  },
  {
    name: "Intel Core i7-13700K",
    cores: 16,
    threads: 24,
    socket: "LGA1700",
    score: 1400,
    tdp: 125,
    released: 2022,
  },

  // Enthusiast CPUs (enthusiast tier)
  {
    name: "AMD Ryzen 9 3900X",
    cores: 12,
    threads: 24,
    socket: "AM4",
    score: 950,
    tdp: 105,
    released: 2019,
  },
  {
    name: "AMD Ryzen 9 5900X",
    cores: 12,
    threads: 24,
    socket: "AM4",
    score: 1250,
    tdp: 105,
    released: 2020,
  },
  {
    name: "AMD Ryzen 9 7950X",
    cores: 16,
    threads: 32,
    socket: "AM5",
    score: 1600,
    tdp: 105,
    released: 2022,
  },
  {
    name: "Intel Core i9-11900K",
    cores: 8,
    threads: 16,
    socket: "LGA1200",
    score: 1100,
    tdp: 125,
    released: 2021,
  },
  {
    name: "Intel Core i9-12900K",
    cores: 16,
    threads: 24,
    socket: "LGA1700",
    score: 1400,
    tdp: 125,
    released: 2021,
  },
  {
    name: "Intel Core i9-13900K",
    cores: 24,
    threads: 32,
    socket: "LGA1700",
    score: 1700,
    tdp: 125,
    released: 2022,
  },

  // Budget option for completeness
  {
    name: "AMD Ryzen 3 3200G",
    cores: 4,
    threads: 4,
    socket: "AM4",
    score: 250,
    tdp: 35,
    released: 2019,
  },
];

/**
 * Fetch and normalize CPU data.
 * Returns a list of normalized CPUs ready for API use.
 */
export async function ingestCPUs(): Promise<CPU[]> {
  try {
    logInfo("Starting CPU data ingestion");

    // Normalize and deduplicate
    let cpus = CPU_DATASET.map((raw) => normalizeCPU(raw));
    cpus = deduplicateByName(cpus);
    cpus = sortByScore(cpus);

    logInfo("Successfully ingested CPUs", {
      count: cpus.length,
      tierBreakdown: {
        low: cpus.filter((c) => c.tier === "low").length,
        mid: cpus.filter((c) => c.tier === "mid").length,
        high: cpus.filter((c) => c.tier === "high").length,
        enthusiast: cpus.filter((c) => c.tier === "enthusiast").length,
      },
    });

    return cpus;
  } catch (error) {
    logError("Failed to ingest CPUs", {
      error: error instanceof Error ? error.message : String(error),
    });
    throw error;
  }
}
