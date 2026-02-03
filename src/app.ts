import { Hono } from "hono";
import { debugRoute } from "./routes/debug";
import { upgradeRoute } from "./routes/upgrade";
import { pricingRoute } from "./routes/pricing";

export const app = new Hono();

app.get("/", (c) => {
  return c.json({ status: "ok" });
});

app.route("/debug", debugRoute);
app.route("/upgrade", upgradeRoute);
app.route("/pricing", pricingRoute);
