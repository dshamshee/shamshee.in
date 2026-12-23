import net from "node:net";
import { loadEnvConfig } from "@next/env";
import { defineConfig } from "drizzle-kit";

// drizzle-kit doesn't read .env files itself — load them exactly like Next.js does.
loadEnvConfig(process.cwd());
// allow slower connects (see src/lib/server/db.ts)
net.setDefaultAutoSelectFamilyAttemptTimeout(2000);

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not set. Add it to .env or .env.local.");
}

export default defineConfig({
  schema: "./src/lib/server/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: { url: process.env.DATABASE_URL },
  strict: true,
  verbose: true,
});
