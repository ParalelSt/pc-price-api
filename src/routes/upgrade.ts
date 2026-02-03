import { Hono } from "hono";
import { analyzeUpgrade } from "../logic/upgrade/analyzeUpgrade";
import { validateUpgradeInput } from "../logic/upgrade/validation";
import { generateExplanation } from "../logic/upgrade/explanation";
import { apiKeyMiddleware } from "../middleware/apiKey";

export const upgradeRoute = new Hono();

upgradeRoute.use(apiKeyMiddleware);

upgradeRoute.post("/analyze", async (c) => {
  const body = await c.req.json();

  const validation = validateUpgradeInput(body);

  if (!validation.success) {
    const errorDetails = validation.error.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
    }));
    return c.json(
      {
        error: "Validation failed",
        details: errorDetails,
      },
      400,
    );
  }

  const result = analyzeUpgrade(validation.data);

  const explanation = generateExplanation(
    result.limitingComponent,
    validation.data.useCase,
    validation.data.resolution,
    result.estimatedGainPercent,
  );

  return c.json({
    ...result,
    explanation,
  });
});

upgradeRoute.get("/docs", async (c) => {
  return c.json({
    endpoint: "POST /upgrade/analyze",
    method: "POST",
    authentication: "Bearer token in Authorization header",
    requestSchema: {
      cpuId: "string (required) - CPU model identifier",
      gpuId: "string (required) - GPU model identifier",
      ramGb:
        "number (required) - RAM in GB, integer between 4 and 128 inclusive",
      useCase: "string (required) - One of: 'gaming', 'editing', 'streaming'",
      resolution: "string (required) - One of: '1080p', '1440p', '4k'",
    },
    exampleRequest: {
      cpuId: "r5-3600",
      gpuId: "gtx-1660",
      ramGb: 16,
      useCase: "gaming",
      resolution: "1440p",
    },
    exampleResponse: {
      limitingComponent: "gpu",
      upgradePriority: ["gpu"],
      estimatedGainPercent: 28,
      confidence: "high",
      recommendedPsuWattage: 550,
      recommendedRamGb: null,
      explanation:
        "GPU performance is significantly lower than CPU for gaming at 1440p gaming. Upgrading your GPU could yield approximately 28% performance improvement.",
      debug: {
        cpuScore: 680,
        gpuScore: 390,
        cpuEffective: 272,
        gpuEffective: 322.92,
        resolutionMultiplier: 1.2,
        gpuPressureApplied: true,
      },
    },
  });
});
