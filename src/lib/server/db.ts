import net from "node:net";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

// Node gives each address only 250 ms when racing IPv4/IPv6 ("happy eyeballs"). On higher-latency
// links (e.g. India → Neon us-east-2) every attempt gets cut off and fetch fails with ETIMEDOUT.
net.setDefaultAutoSelectFamilyAttemptTimeout(2000);

const url = process.env.DATABASE_URL;
if (!url) {
  throw new Error("DATABASE_URL is not set. Add your Postgres (Neon) connection string to .env or .env.local.");
}

/** Shared Drizzle client (Neon serverless HTTP driver). */
export const db = drizzle(url, { schema });
export type Db = typeof db;
