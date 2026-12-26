import { createClient, type Client } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";

const isProd = process.env.NODE_ENV === "production";
const isBuildPhase = process.env.NEXT_PHASE === "phase-production-build";

const url = process.env.TURSO_DATABASE_URL || (isProd && !isBuildPhase ? "" : "file:local.db");
if (!url) {
  throw new Error("TURSO_DATABASE_URL is required in production.");
}

const authToken = process.env.TURSO_AUTH_TOKEN;

export const client: Client = createClient({
  url,
  authToken,
});

export const db = drizzle(client, { schema });
