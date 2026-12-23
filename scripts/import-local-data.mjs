// One-off: copy the old file-based store (.data/db.json) into Postgres.
// Safe to re-run: existing rows are skipped, the kudos counter never goes down.
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import nextEnv from "@next/env";
import { neon } from "@neondatabase/serverless";

nextEnv.loadEnvConfig(process.cwd(), false, { info() {}, error: console.error });
net.setDefaultAutoSelectFamilyAttemptTimeout(2000);

const file = path.join(process.cwd(), ".data", "db.json");
if (!fs.existsSync(file)) {
  console.log("Nothing to import: .data/db.json not found.");
  process.exit(0);
}
if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");

const sql = neon(process.env.DATABASE_URL);
const data = JSON.parse(fs.readFileSync(file, "utf8"));
const n = { views: 0, sessions: 0, broadcasts: 0, seen: 0, messages: 0 };

for (const s of Object.values(data.sessions ?? {})) {
  const r = await sql`insert into sessions (id, first_seen, last_seen, views, current_path, current_section, referrer, country, city, device, browser, os)
    values (${s.id}, ${s.firstSeen}, ${s.lastSeen}, ${s.views}, ${s.currentPath}, ${s.currentSection ?? null}, ${s.referrer}, ${s.country}, ${s.city}, ${s.device}, ${s.browser}, ${s.os})
    on conflict (id) do nothing returning id`;
  n.sessions += r.length;
}
for (const v of data.views ?? []) {
  const r = await sql`insert into views (id, session_id, path, referrer, country, city, device, browser, os, duration_ms, created_at)
    values (${v.id}, ${v.sessionId}, ${v.path}, ${v.referrer}, ${v.country}, ${v.city}, ${v.device}, ${v.browser}, ${v.os}, ${Math.round(v.durationMs)}, ${v.createdAt})
    on conflict (id) do nothing returning id`;
  n.views += r.length;
}
for (const b of data.broadcasts ?? []) {
  const r = await sql`insert into broadcasts (id, title, message, cta_label, cta_url, target, active, created_at)
    values (${b.id}, ${b.title}, ${b.message}, ${b.ctaLabel}, ${b.ctaUrl}, ${b.target}, ${b.active}, ${b.createdAt})
    on conflict (id) do nothing returning id`;
  n.broadcasts += r.length;
}
for (const [sessionId, ids] of Object.entries(data.seen ?? {})) {
  for (const broadcastId of ids) {
    const r = await sql`insert into broadcast_seen (session_id, broadcast_id) values (${sessionId}, ${broadcastId}) on conflict do nothing returning session_id`;
    n.seen += r.length;
  }
}
for (const m of data.messages ?? []) {
  const r = await sql`insert into messages (id, name, email, message, source, session_id, read, created_at)
    values (${m.id}, ${m.name}, ${m.email}, ${m.message}, ${m.source}, ${m.sessionId}, ${m.read}, ${m.createdAt})
    on conflict (id) do nothing returning id`;
  n.messages += r.length;
}
for (const [key, value] of Object.entries(data.counters ?? {})) {
  await sql`insert into counters (key, value) values (${key}, ${value})
    on conflict (key) do update set value = greatest(counters.value, excluded.value)`;
}

console.log("Imported:", n, "counters:", data.counters ?? {});
