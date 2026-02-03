import { Hono } from "hono";
import { apiKeyMiddleware } from "../middleware/apiKey";

export const pricingRoute = new Hono();

pricingRoute.use(apiKeyMiddleware);

interface PricingInput {
  componentId: string;
  componentType: "cpu" | "gpu";
}

interface PricingInsight {
  componentId: string;
  componentType: "cpu" | "gpu";
  averagePrice30d: number;
  averagePrice90d: number;
  trend: "up" | "down" | "stable";
  confidence: "low" | "medium" | "high";
  priceHistory: Array<{
    date: string;
    price: number;
  }>;
}

pricingRoute.post("/insights", async (c) => {
  const body = await c.req.json<PricingInput>();

  const { componentId, componentType } = body;

  // TODO: Implement real pricing data source
  // For now, return stubbed response with placeholder values
  const insight: PricingInsight = {
    componentId,
    componentType,
    averagePrice30d: 0,
    averagePrice90d: 0,
    trend: "stable",
    confidence: "low",
    priceHistory: [],
  };

  return c.json({
    ...insight,
    message: "Pricing Intelligence API is under development",
    status: "stubbed",
  });
});

pricingRoute.get("/docs", async (c) => {
  return c.json({
    endpoint: "POST /pricing/insights",
    method: "POST",
    authentication: "Bearer token in Authorization header",
    status: "Under development",
    requestSchema: {
      componentId:
        "string (required) - Component identifier (e.g., 'gtx-1660', 'r5-3600')",
      componentType: "string (required) - One of: 'cpu', 'gpu'",
    },
    exampleRequest: {
      componentId: "gtx-1660",
      componentType: "gpu",
    },
    exampleResponse: {
      componentId: "gtx-1660",
      componentType: "gpu",
      averagePrice30d: 0,
      averagePrice90d: 0,
      trend: "stable",
      confidence: "low",
      priceHistory: [],
      message: "Pricing Intelligence API is under development",
      status: "stubbed",
    },
  });
});
