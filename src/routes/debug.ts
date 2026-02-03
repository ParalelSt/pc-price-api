import { Hono } from "hono";
import { CPUs } from "../data/cpu";
import { GPUs } from "../data/gpu";

export const debugRoute = new Hono();

debugRoute.get("/models", (c) => {
  return c.json({
    cpus: CPUs.length,
    gpus: GPUs.length,
  });
});
