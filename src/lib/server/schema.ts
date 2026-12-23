import { boolean, index, integer, pgTable, primaryKey, text, timestamp } from "drizzle-orm/pg-core";

export const views = pgTable(
  "views",
  {
    id: text("id").primaryKey(),
    sessionId: text("session_id").notNull(),
    path: text("path").notNull(),
    referrer: text("referrer"),
    country: text("country"),
    city: text("city"),
    device: text("device").notNull(),
    browser: text("browser").notNull(),
    os: text("os").notNull(),
    durationMs: integer("duration_ms").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
  },
  (t) => [index("views_created_idx").on(t.createdAt), index("views_session_idx").on(t.sessionId)],
);

export const sessions = pgTable(
  "sessions",
  {
    id: text("id").primaryKey(),
    firstSeen: timestamp("first_seen", { withTimezone: true }).notNull(),
    lastSeen: timestamp("last_seen", { withTimezone: true }).notNull(),
    views: integer("views").notNull().default(0),
    currentPath: text("current_path").notNull(),
    currentSection: text("current_section"),
    referrer: text("referrer"),
    country: text("country"),
    city: text("city"),
    device: text("device").notNull(),
    browser: text("browser").notNull(),
    os: text("os").notNull(),
  },
  (t) => [index("sessions_last_seen_idx").on(t.lastSeen)],
);

export const broadcasts = pgTable(
  "broadcasts",
  {
    id: text("id").primaryKey(),
    title: text("title").notNull(),
    message: text("message").notNull(),
    ctaLabel: text("cta_label"),
    ctaUrl: text("cta_url"),
    target: text("target").notNull(),
    active: boolean("active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
  },
  (t) => [index("broadcasts_created_idx").on(t.createdAt)],
);

export const broadcastSeen = pgTable(
  "broadcast_seen",
  {
    sessionId: text("session_id").notNull(),
    broadcastId: text("broadcast_id").notNull(),
  },
  (t) => [primaryKey({ columns: [t.sessionId, t.broadcastId] })],
);

export const counters = pgTable("counters", {
  key: text("key").primaryKey(),
  value: integer("value").notNull().default(0),
});

export const messages = pgTable(
  "messages",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    email: text("email"),
    message: text("message").notNull(),
    source: text("source").notNull(),
    sessionId: text("session_id"),
    read: boolean("read").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
  },
  (t) => [index("messages_created_idx").on(t.createdAt)],
);
