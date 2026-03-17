import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";

const app = new Hono();

// Allowed origins for CORS (set APP_URL in Supabase Edge Function secrets for production)
const appUrl = Deno.env.get("APP_URL")?.replace(/\/$/, "");
const isDev = Deno.env.get("APP_ENV") === "development" || !appUrl;
const allowedOrigins = appUrl
  ? [
      appUrl,
      appUrl.replace(/^(https?:\/\/)([^/]+)/, (_, p, h) => `${p}www.${h}`),
      ...(isDev ? ["http://localhost:5173", "http://localhost:3000"] : []),
    ]
  : ["http://localhost:5173", "http://localhost:3000"];

// Enable logger
app.use('*', logger(console.log));

// CORS restricted to app domain(s) in production
app.use(
  "/*",
  cors({
    origin: allowedOrigins,
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-3f610d8b/health", (c) => {
  return c.json({ status: "ok" });
});

Deno.serve(app.fetch);