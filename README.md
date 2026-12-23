# Danish Shamshee — Portfolio

Next.js 16 (App Router, Cache Components) · shadcn/ui (Base UI) · Tailwind v4 · Motion · Lenis

## Run it

```bash
npm install
npm run dev          # http://localhost:3000   ·   admin: http://localhost:3000/admin
```

Admin password lives in `.env.local` (`ADMIN_PASSWORD`). Change it before deploying.

## Edit content

Everything on the site (bio, skills, experience, projects, links, stats) is in **`src/lib/data.ts`**.
Project screenshots are in `public/previews/`.

## What's inside

**Public site** — animated hero with typed `developer.ts` card, rotating words & count-up stats ·
two-way tech marquee + spotlight bento grid · scroll-drawn experience timeline · sticky stacking
project cards with parallax · live GitHub contribution calendar (cached hourly) · contact form ·
⌘K / Ctrl+K command palette · dark/light theme with a circular ripple transition · live Patna clock
(IST) and "N people viewing now" indicator · aurora + film-grain backdrop · smooth scrolling ·
scroll progress bar · cursor glow. Colours follow the DS logo (periwinkle → lavender-pink).

**Visitor magnets**
- *Interactive terminal* — press <kbd>`</kbd> (or the `>_` button): `help`, `neofetch`, `projects`, `open nearly`,
  `skills`, `contact`, `email`, `theme light`, `goto contact`, history (↑/↓), Tab completion… and `sudo hire-danish` 🎉.
- *Applause button* — floating 👏 counter; each visitor can clap up to 16 times, the total is public social proof
  and shows up in the admin dashboard.
- *TL;DR* — "Danish in 30 seconds" sheet for recruiters (navbar / ⌘K): availability, key wins, core stack, one-click contact.
  Edit its content via `highlights` and `topStack` in `src/lib/data.ts`.
Respects `prefers-reduced-motion`.

**Admin panel (`/admin`)**
- *Overview* — unique visitors, page views, live count, avg. time on site, bounce rate, returning
  visitors, traffic chart (with table view), visits by hour, countries, sources, devices, browsers, OS.
- *Live visitors* — who is on the site right now (location, device, section they're reading,
  source) refreshed every 5 s, with a **Nudge** button that pops a personal message on that
  visitor's screen within ~15 s.
- *Engage* — site-wide announcement popup with live preview (e.g. "Open to opportunities → Get in touch").
- *Inbox* — contact-form messages and replies visitors send back from a nudge.
- Toast alerts when a new visitor arrives or a message comes in; tab title shows live/unread counts.
- "Exclude my visits" toggle (on by default after you log in on a browser).

Privacy: visitors get an anonymous random ID in localStorage — no cookies, no IPs stored; bots are ignored.

## Database (Postgres + Drizzle ORM)

All data lives in Postgres (Neon) via Drizzle ORM. `DATABASE_URL` is required (in `.env` or `.env.local`).

| File | Purpose |
|---|---|
| `src/lib/server/schema.ts` | Table definitions: `views`, `sessions`, `broadcasts`, `broadcast_seen`, `messages`, `counters` |
| `src/lib/server/db.ts` | Shared Drizzle client (Neon serverless HTTP driver) |
| `src/lib/server/pg-repo.ts` | All queries used by the app |
| `drizzle/` | Versioned SQL migrations (commit these) |

```bash
npm run db:generate   # after editing schema.ts → creates a new migration in drizzle/
npm run db:migrate    # applies pending migrations to DATABASE_URL
npm run db:studio     # browse your data in Drizzle Studio
npm run db:import-local  # one-off: copy an old .data/db.json into Postgres (safe to re-run)
```

Country/city detection uses Vercel (`x-vercel-ip-*`) or Cloudflare (`cf-ipcountry`) headers, so it
shows "Unknown" when running locally.

## Deploy (Vercel)

Set env vars `ADMIN_PASSWORD`, `ADMIN_SECRET`, `DATABASE_URL`, run `npm run db:migrate`, deploy.
The admin cookie is `Secure` in production, so serve the site over HTTPS.
