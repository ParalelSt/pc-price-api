import { Hono } from "hono";
import { loadCPUs, loadGPUs, getCacheStatus } from "../ingestion/loader";

export const debugRoute = new Hono();

debugRoute.get("/models", (c) => {
  const cpus = loadCPUs();
  const gpus = loadGPUs();

  return c.json({
    cpus: cpus.length,
    gpus: gpus.length,
  });
});

debugRoute.get("/cache-status", (c) => {
  const status = getCacheStatus();
  return c.json({
    cacheStatus: status,
    message: "Data is loaded from local cache. Run npm run ingest to update.",
  });
});
