import { and, count, desc, eq, gte, sql } from "drizzle-orm";
import { db } from "./db";
import * as t from "./schema";
import type { Repo } from "./types";

/** All storage goes through Postgres via Drizzle. */
export const pgRepo: Repo = {
  async insertView(v) {
    await db.insert(t.views).values(v);
  },
  async addViewDuration(viewId, sessionId, ms) {
    await db
      .update(t.views)
      .set({ durationMs: sql`${t.views.durationMs} + ${ms}` })
      .where(and(eq(t.views.id, viewId), eq(t.views.sessionId, sessionId)));
  },
  async upsertSession({ isNewView, firstSeen, ...s }) {
    await db
      .insert(t.sessions)
      .values({ ...s, firstSeen: firstSeen ?? s.lastSeen, views: isNewView ? 1 : 0 })
      .onConflictDoUpdate({
        target: t.sessions.id,
        set: {
          lastSeen: s.lastSeen,
          currentPath: s.currentPath,
          currentSection: s.currentSection,
          country: s.country,
          city: s.city,
          device: s.device,
          browser: s.browser,
          os: s.os,
          views: sql`${t.sessions.views} + ${isNewView ? 1 : 0}`,
        },
      });
  },
  async touchSession(id, at, section) {
    const res = await db
      .update(t.sessions)
      .set(section !== null ? { lastSeen: at, currentSection: section } : { lastSeen: at })
      .where(eq(t.sessions.id, id))
      .returning({ id: t.sessions.id });
    return res.length > 0;
  },
  async viewsSince(since) {
    return db.select().from(t.views).where(gte(t.views.createdAt, since));
  },
  async sessionsSince(since) {
    return db.select().from(t.sessions).where(gte(t.sessions.lastSeen, since));
  },
  async totals() {
    const [[v], [s]] = await Promise.all([
      db.select({ n: count() }).from(t.views),
      db.select({ n: count() }).from(t.sessions),
    ]);
    return { views: Number(v.n), sessions: Number(s.n) };
  },

  async listBroadcasts() {
    return db.select().from(t.broadcasts).orderBy(desc(t.broadcasts.createdAt));
  },
  async insertBroadcast(b) {
    await db.insert(t.broadcasts).values(b);
  },
  async updateBroadcast(id, patch) {
    await db.update(t.broadcasts).set(patch).where(eq(t.broadcasts.id, id));
  },
  async deleteBroadcast(id) {
    await db.delete(t.broadcasts).where(eq(t.broadcasts.id, id));
  },
  async seenBroadcastIds(sessionId) {
    const rows = await db
      .select({ id: t.broadcastSeen.broadcastId })
      .from(t.broadcastSeen)
      .where(eq(t.broadcastSeen.sessionId, sessionId));
    return rows.map((r) => r.id);
  },
  async markSeen(sessionId, broadcastId) {
    await db.insert(t.broadcastSeen).values({ sessionId, broadcastId }).onConflictDoNothing();
  },

  async getCounter(key) {
    const [row] = await db.select().from(t.counters).where(eq(t.counters.key, key));
    return row?.value ?? 0;
  },
  async incCounter(key, by) {
    const [row] = await db
      .insert(t.counters)
      .values({ key, value: by })
      .onConflictDoUpdate({ target: t.counters.key, set: { value: sql`${t.counters.value} + ${by}` } })
      .returning({ value: t.counters.value });
    return row.value;
  },

  async listMessages() {
    return db.select().from(t.messages).orderBy(desc(t.messages.createdAt));
  },
  async insertMessage(m) {
    await db.insert(t.messages).values(m);
  },
  async updateMessage(id, patch) {
    await db.update(t.messages).set(patch).where(eq(t.messages.id, id));
  },
  async deleteMessage(id) {
    await db.delete(t.messages).where(eq(t.messages.id, id));
  },
};
