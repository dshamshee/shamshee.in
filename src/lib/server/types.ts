export type ViewRow = {
  id: string;
  sessionId: string;
  path: string;
  referrer: string | null;
  country: string | null;
  city: string | null;
  device: string;
  browser: string;
  os: string;
  durationMs: number;
  createdAt: Date;
};

export type SessionRow = {
  id: string;
  firstSeen: Date;
  lastSeen: Date;
  views: number;
  currentPath: string;
  currentSection: string | null;
  referrer: string | null;
  country: string | null;
  city: string | null;
  device: string;
  browser: string;
  os: string;
};

export type BroadcastRow = {
  id: string;
  title: string;
  message: string;
  ctaLabel: string | null;
  ctaUrl: string | null;
  /** "all" or a specific session id */
  target: string;
  active: boolean;
  createdAt: Date;
};

export type MessageRow = {
  id: string;
  name: string;
  email: string | null;
  message: string;
  source: string; // "contact" | "nudge-reply"
  sessionId: string | null;
  read: boolean;
  createdAt: Date;
};

export interface Repo {
  insertView(v: ViewRow): Promise<void>;
  addViewDuration(viewId: string, sessionId: string, ms: number): Promise<void>;
  upsertSession(s: Omit<SessionRow, "views" | "firstSeen"> & { firstSeen?: Date; isNewView: boolean }): Promise<void>;
  touchSession(id: string, at: Date, section: string | null): Promise<boolean>;
  viewsSince(since: Date): Promise<ViewRow[]>;
  sessionsSince(since: Date): Promise<SessionRow[]>;
  totals(): Promise<{ views: number; sessions: number }>;

  listBroadcasts(): Promise<BroadcastRow[]>;
  insertBroadcast(b: BroadcastRow): Promise<void>;
  updateBroadcast(id: string, patch: Partial<Pick<BroadcastRow, "active">>): Promise<void>;
  deleteBroadcast(id: string): Promise<void>;
  seenBroadcastIds(sessionId: string): Promise<string[]>;
  markSeen(sessionId: string, broadcastId: string): Promise<void>;

  getCounter(key: string): Promise<number>;
  incCounter(key: string, by: number): Promise<number>;

  listMessages(): Promise<MessageRow[]>;
  insertMessage(m: MessageRow): Promise<void>;
  updateMessage(id: string, patch: Partial<Pick<MessageRow, "read">>): Promise<void>;
  deleteMessage(id: string): Promise<void>;
}
