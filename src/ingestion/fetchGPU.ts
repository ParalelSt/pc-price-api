import { GPU } from "../models/gpu";
import { normalizeGPU, deduplicateByName, sortByScore } from "./normalizers";
import { logInfo, logError } from "./logger";

/**
 * GPU data ingestion from stable public sources.
 * Uses curated GPU specification data that doesn't require scraping.
 */

/**
 * Curated GPU dataset from public specifications.
 * Source: Common knowledge of GPU specs (no scraping).
 * This is a starter dataset that can be extended.
 */
const GPU_DATASET = [
  // Budget GPUs (low tier)
  {
    name: "GTX 1050",
    vramGb: 2,
    score: 180,
    tdp: 75,
    released: 2017,
  },
  {
    name: "GTX 1050 Ti",
    vramGb: 4,
    score: 220,
    tdp: 75,
    released: 2017,
  },
  {
    name: "RTX 3050",
    vramGb: 8,
    score: 350,
    tdp: 130,
    released: 2022,
  },
  {
    name: "RX 6500 XT",
    vramGb: 4,
    score: 320,
    tdp: 150,
    released: 2021,
  },

  // Mid-range GPUs (mid tier)
  {
    name: "GTX 1660",
    vramGb: 6,
    score: 390,
    tdp: 120,
    released: 2019,
  },
  {
    name: "GTX 1660 Ti",
    vramGb: 6,
    score: 450,
    tdp: 120,
    released: 2019,
  },
  {
    name: "GTX 1080",
    vramGb: 8,
    score: 520,
    tdp: 180,
    released: 2016,
  },
  {
    name: "RTX 2070",
    vramGb: 8,
    score: 510,
    tdp: 175,
    released: 2019,
  },
  {
    name: "RTX 2080",
    vramGb: 8,
    score: 650,
    tdp: 215,
    released: 2018,
  },
  {
    name: "RTX 3060",
    vramGb: 12,
    score: 620,
    tdp: 170,
    released: 2021,
  },
  {
    name: "RTX 3060 Ti",
    vramGb: 8,
    score: 740,
    tdp: 200,
    released: 2020,
  },
  {
    name: "RX 5700 XT",
    vramGb: 8,
    score: 600,
    tdp: 225,
    released: 2019,
  },
  {
    name: "RX 6700 XT",
    vramGb: 12,
    score: 700,
    tdp: 230,
    released: 2021,
  },
  {
    name: "Arc A770",
    vramGb: 8,
    score: 680,
    tdp: 225,
    released: 2022,
  },

  // High-end GPUs (high tier)
  {
    name: "RTX 3070",
    vramGb: 8,
    score: 820,
    tdp: 220,
    released: 2020,
  },
  {
    name: "RTX 3070 Ti",
    vramGb: 8,
    score: 920,
    tdp: 290,
    released: 2021,
  },
  {
    name: "RTX 3080",
    vramGb: 10,
    score: 1050,
    tdp: 320,
    released: 2020,
  },
  {
    name: "RTX 4070",
    vramGb: 12,
    score: 1100,
    tdp: 200,
    released: 2023,
  },
  {
    name: "RTX 4080",
    vramGb: 16,
    score: 1450,
    tdp: 320,
    released: 2022,
  },
  {
    name: "RX 6800 XT",
    vramGb: 16,
    score: 1000,
    tdp: 300,
    released: 2020,
  },
  {
    name: "RX 6900 XT",
    vramGb: 16,
    score: 1050,
    tdp: 300,
    released: 2020,
  },
  {
    name: "RX 7900 GRE",
    vramGb: 24,
    score: 1350,
    tdp: 350,
    released: 2023,
  },

  // Enthusiast GPUs (enthusiast tier)
  {
    name: "RTX 3090",
    vramGb: 24,
    score: 1200,
    tdp: 350,
    released: 2020,
  },
  {
    name: "RTX 4090",
    vramGb: 24,
    score: 1650,
    tdp: 450,
    released: 2022,
  },
  {
    name: "RTX 6000 Ada",
    vramGb: 48,
    score: 1800,
    tdp: 560,
    released: 2023,
  },
  {
    name: "RX 7900 XTX",
    vramGb: 24,
    score: 1400,
    tdp: 420,
    released: 2022,
  },
];

/**
 * Fetch and normalize GPU data.
 * Returns a list of normalized GPUs ready for API use.
 */
export async function ingestGPUs(): Promise<GPU[]> {
  try {
    logInfo("Starting GPU data ingestion");

    // Normalize and deduplicate
    let gpus = GPU_DATASET.map((raw) => normalizeGPU(raw));
    gpus = deduplicateByName(gpus);
    gpus = sortByScore(gpus);

    logInfo("Successfully ingested GPUs", {
      count: gpus.length,
      tierBreakdown: {
        low: gpus.filter((g) => g.tier === "low").length,
        mid: gpus.filter((g) => g.tier === "mid").length,
        high: gpus.filter((g) => g.tier === "high").length,
        enthusiast: gpus.filter((g) => g.tier === "enthusiast").length,
      },
    });

    return gpus;
  } catch (error) {
    logError("Failed to ingest GPUs", {
      error: error instanceof Error ? error.message : String(error),
    });
    throw error;
  }
}
