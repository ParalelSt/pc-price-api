import { Context, Next } from "hono";

const VALID_API_KEY = process.env.API_KEY || "default-dev-key";

export async function apiKeyMiddleware(c: Context, next: Next) {
  const authHeader = c.req.header("Authorization");

  if (!authHeader) {
    return c.json(
      {
        error: "Missing Authorization header",
        message: "Include: Authorization: Bearer <API_KEY>",
      },
      401,
    );
  }

  const parts = authHeader.split(" ");
  if (parts.length !== 2 || parts[0] !== "Bearer") {
    return c.json(
      {
        error: "Invalid Authorization header format",
        message: "Use: Authorization: Bearer <API_KEY>",
      },
      401,
    );
  }

  const apiKey = parts[1];
  if (apiKey !== VALID_API_KEY) {
    return c.json(
      {
        error: "Invalid API key",
        message: "The provided API key is not authorized",
      },
      401,
    );
  }

  await next();
}
