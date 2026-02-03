#!/usr/bin/env ts-node
/**
 * Data ingestion CLI script.
 * Usage:
 *   npm run ingest              - Fetch all data (CPUs, GPUs, prices)
 *   npm run ingest:cpus         - Fetch CPU data only
 *   npm run ingest:gpus         - Fetch GPU data only
 *   npm run ingest:prices       - Fetch pricing data only
 */

import {
  runIngestion,
  runCPUIngestion,
  runGPUIngestion,
  runPricingIngestion,
} from "../ingestion/orchestrator";

async function main() {
  const command = process.argv[2] || "all";

  console.log(`\n🔄 Data Ingestion CLI\n`);

  let result;

  switch (command) {
    case "all":
    default:
      console.log("Command: Fetch all data (CPUs, GPUs, Prices)\n");
      result = await runIngestion();
      break;

    case "cpus":
      console.log("Command: Fetch CPU data only\n");
      result = await runCPUIngestion();
      break;

    case "gpus":
      console.log("Command: Fetch GPU data only\n");
      result = await runGPUIngestion();
      break;

    case "prices":
      console.log("Command: Fetch pricing data only\n");
      result = await runPricingIngestion();
      break;

    case "help":
      printHelp();
      return;
  }

  // Display result
  console.log(`\n📊 Result: ${result.success ? "✅ SUCCESS" : "❌ FAILED"}`);

  if (result.success) {
    if (result.cpuCount) console.log(`  • CPUs ingested: ${result.cpuCount}`);
    if (result.gpuCount) console.log(`  • GPUs ingested: ${result.gpuCount}`);
    if (result.cpuPricesCount)
      console.log(`  • CPU prices ingested: ${result.cpuPricesCount}`);
    if (result.gpuPricesCount)
      console.log(`  • GPU prices ingested: ${result.gpuPricesCount}`);
  } else {
    console.log(`  • Error: ${result.error}`);
  }

  console.log(`  • Timestamp: ${result.timestamp}\n`);

  process.exit(result.success ? 0 : 1);
}

function printHelp() {
  console.log(`
Ingestion CLI Help

Usage:
  npm run ingest              Fetch all data (CPUs, GPUs, Prices)
  npm run ingest:cpus         Fetch CPU data only
  npm run ingest:gpus         Fetch GPU data only
  npm run ingest:prices       Fetch pricing data only
  npm run ingest:help         Show this help message

Examples:
  npm run ingest
  npm run ingest:cpus
  npm run ingest:prices

Notes:
  - Data is cached in ./data-cache/
  - Logs are written to ./data-cache/ingestion.log
  - The API loads data from cache on startup
  - Run ingestion manually or via cron job for updates

`);
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
