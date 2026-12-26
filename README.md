# aidra.in

Personal portfolio website for Aidrain Alcantara — RM / Technician at OSE,
Taiwan, with previous experience as a Junior Zoho Developer. A personal
record of work, background, and tools — not a job-application site.

Live site: [www.aidra.in](https://www.aidra.in)

## Tech stack

- Next.js 14 (App Router) and React 18
- TypeScript and Tailwind CSS
- Framer Motion for subtle reveal animations
- React Hook Form for the contact form (delivered to Telegram)
- Deployed on Vercel (with Vercel Analytics and Speed Insights)

## Getting started

```bash
git clone https://github.com/aidrain24/aidalc.git
cd aidalc
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

## Environment variables

The homepage contact form delivers messages to Aidrain's Telegram bot
(@aidalc_bot) through `app/api/contact/route.ts` — no EmailJS keys needed.
It reuses the server-side `TELEGRAM_BOT_TOKEN` from the analytics setup
below (see "Analytics (GA4) + Telegram visitor alerts"); without it the
form returns a friendly error. Spam guards: hidden honeypot field, bot
user-agent filter, and a per-IP rate limit (3 messages per 10 minutes).

After Telegram accepts a message, the sender also gets a confirmation
auto-reply email ("Thanks for your message — Aidrain Alcantara", from
`hello@aidra.in`, replies go to Aidrain's Gmail) via
[Resend](https://resend.com) — see `app/lib/email.ts`. It only sends
after validation, honeypot, and rate-limit checks pass, and it is
best-effort: without `RESEND_API_KEY` (or if Resend fails) the form
still succeeds and the response reports `emailSent: false`. Aidrain
also gets an owner copy at `aidrainalcantara@gmail.com` (override with
`CONTACT_OWNER_EMAIL`) with Reply-To set to the sender, so tapping
Reply in Gmail answers the visitor directly.

### Resend setup (one-time)

1. Create a free account at resend.com.
2. In Resend, add the domain `aidra.in` (Domains → Add Domain).
   Resend shows DNS records (SPF/DKIM, usually TXT/MX/CNAME rows).
3. Add those exact records in Vercel DNS (Vercel → Domains →
   aidra.in → DNS Records), then wait for Resend to show the domain
   as **Verified**. ⚠️ Without domain verification, Resend only
   delivers to the Resend account owner's own email address — real
   visitors would not receive the auto-reply.
4. In Resend, create an API key (API Keys → Create API Key).
5. In Vercel (aidalc → Settings → Environment Variables), add
   `RESEND_API_KEY` with that key, type **Secret**, all environments.
   Never paste the key in chat or code.
6. Optional: `CONTACT_FROM_EMAIL` overrides the sender
   (default `Aidrain Alcantara <hello@aidra.in>`); the address must be
   on the verified domain.
7. Redeploy, then send yourself a test message through the homepage
   contact form — you should get the Telegram alert and the
   confirmation email.

For local development, create a `.env.local` file (never commit it) with:

```bash
TELEGRAM_BOT_TOKEN=
NEXT_PUBLIC_CRISP_WEBSITE_ID=
```

The same variables must be set in the Vercel project for the live form and
chat to work.

## Coding skills graph

The homepage Skills section shows an animated "Coding skills by
language" graph (self-rated proficiency). Aidrain edits languages
and percentages in the private `/dashboard` ("Coding skills graph"
panel: rename, slider/number percent, add/remove rows, Save).
Values are stored in Neon (`guestbook_settings` key `coding_skills`,
see `app/lib/skillsDb.ts`); defaults live in
`app/data/skillsGraph.ts` and are used until first save or if the
database is unavailable. Saving revalidates the homepage, so edits
appear on the next load (homepage ISR fallback is 30s).

## Guestbook

`/guestbook` lets visitors leave a public hello. Submissions are saved
as **pending** in Neon Postgres (`app/lib/guestbookDb.ts`) and are
**not** published automatically. Telegram (@aidalc_bot) notifies
Aidrain that a message is waiting, with a button/link to the private
`/dashboard`, where he signs in with the dashboard password and taps
**Approve** or **Reject**. Approved messages appear on the wall
immediately (no deploy). The dashboard Guestbook panel is an
Excel-style table (All / Pending / Approved / Hidden / Rejected
filters with counts): the **left column** is the 🙈 hide / 👁 unhide
toggle for approved messages (hidden = off the public wall but kept
in the database), then name, message, country, date, and status
columns, and the **right side** has the status actions — ✅ Approve,
❌ Reject, and 🗑 **Delete forever** (hard delete, with a confirm
step). The **host welcome message** pinned on the wall is editable
in the dashboard (name, emoji, country, message; stored in the
`guestbook_settings` table, falling back to the static seed in
`app/data/guestbook.ts` until first saved). The first approved
message is still a static seed, so it does not appear in the table.
Spam guards: honeypot, bot filter, 2 messages
per 10 minutes per IP. The visitor sees their own message locally as
a "Pending approval" card (localStorage) in the meantime.

### One-time database setup (Neon via Vercel)

1. Vercel → **aidalc** project → **Storage** tab → **Create Database**
   → **Neon** (Postgres), free plan.
2. Connect it to the aidalc project for all environments. Vercel adds
   `DATABASE_URL` automatically — there is no secret to type or paste
   anywhere (and never paste it in chat).
3. Redeploy (Deployments → ⋯ → Redeploy). The `guestbook_entries` and
   `guestbook_settings` tables are created automatically on first use.
4. Test: sign the guestbook, check the Telegram alert, open the
   dashboard link, approve, and see the message on `/guestbook`.

Until the database is connected, everything still works in fallback
mode: submissions go to Telegram only, the wall shows the static
seeds, and the dashboard Guestbook panel shows these setup steps.

### Troubleshooting: approved messages / host edits not showing live

If approving a message or editing the host welcome message works in a
preview dashboard but the live aidra.in guestbook does not change, the
usual cause is that `DATABASE_URL` is enabled only for the Preview
environment in Vercel, so production is still running in fallback
mode with the static seeds. Fix: Vercel → **aidalc** → **Settings** →
**Environment Variables** → confirm `DATABASE_URL` is enabled for
**Production** (add/enable it for Production if it is Preview-only),
then **redeploy production** (Deployments → ⋯ → Redeploy) and refresh
`/guestbook`. Never paste the `DATABASE_URL` value in chat or code.

## Live chat (Crisp)

Visitor chat uses [Crisp](https://crisp.chat) (free plan). The widget is
loaded by `app/components/ui/CrispChat.tsx` and only appears when
`NEXT_PUBLIC_CRISP_WEBSITE_ID` is set — without it, no chat bubble is
rendered. The bubble is hidden on `/contactme` so the QR finder page stays
focused on the contact buttons.

To set it up:

1. Create a free Crisp workspace for aidra.in at
   [crisp.chat](https://crisp.chat).
2. In Crisp, go to **Settings → Workspace → Information** (or
   **Setup & Integrations → Chatbox setup instructions**) and copy the
   **Website ID** shown there.
3. Add it as `NEXT_PUBLIC_CRISP_WEBSITE_ID` in `.env.local` for local
   development, and in the Vercel project (**Settings → Environment
   Variables**) for production, then redeploy.
4. Install the Crisp mobile app and enable notifications to get alerted
   when a visitor writes, and reply from your phone.

## Scripts

```bash
npm run dev        # start the development server
npm run build      # production build
npm run start      # serve the production build
npm run lint       # ESLint (Next.js config)
npm run typecheck  # TypeScript, no emit
```

## Project structure

- `app/` — routes, layout, global styles, fonts
- `app/components/` — header, hero, work, about, contact/footer, shared UI
- `app/data/site.ts` — navigation, social links, certificates, timeline data
- `app/hooks/` — shared hooks (active-section tracking)
- `contexts/` — active-section context for the header navigation
- `public/` — images and icons used by the site

## Analytics (GA4) + Telegram visitor alerts + monthly report

Everything is env-gated: with no variables set, the site behaves exactly
as before. Secrets live only in Vercel environment variables — never in
code, never in chat. If a bot token was ever pasted anywhere public,
revoke it with @BotFather (`/revoke`) and issue a new one.

### Environment variables (Vercel → Settings → Environment Variables)

| Variable | Secret? | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | No (public `G-...` ID) | Optional override; aidra.in measurement ID is the default in code |
| `TELEGRAM_BOT_TOKEN` | **Yes** | Bot that sends visitor alerts, contact-form messages + monthly report |
| `TELEGRAM_CHAT_ID` | No | Optional override; Aidrain chat ID is the default in code |
| `GA4_PROPERTY_ID` | No | Numeric GA4 property ID for the monthly report (defaults to the aidra.in property in code) |
| `GA4_SERVICE_ACCOUNT_JSON` | **Yes** | Google service-account key JSON used to read GA4 data |
| `CRON_SECRET` | **Yes** | Protects `/api/monthly-report`; Vercel Cron sends it as a Bearer token |
| `DASHBOARD_PASSWORD` | **Yes** | Password for the private `/dashboard` page; without it the dashboard stays locked |
| `DATABASE_URL` | **Yes** | Neon Postgres connection for guestbook storage/approval; added automatically by the Vercel Neon integration (`POSTGRES_URL` also accepted) |

### Setup steps

1. **GA4 measurement ID** — In [Google Analytics](https://analytics.google.com),
   open the aidra.in property → **Admin → Data Streams → Web** and copy the
   **Measurement ID** (`G-XXXXXXXXXX`). This is different from the numeric
   Property ID. Set it as `NEXT_PUBLIC_GA_MEASUREMENT_ID` in Vercel and
   redeploy. Page views are tracked on route changes, including
   `/contactme` and `/myresume`.
2. **Telegram bot** — Message [@BotFather](https://t.me/BotFather), create a
   bot with `/newbot`, and put its token directly into Vercel as
   `TELEGRAM_BOT_TOKEN`. Do not paste the token in chat or code.
3. **Telegram chat ID** — Send your bot any message, then open
   `https://api.telegram.org/bot<TOKEN>/getUpdates` in a browser (with your
   token) and read `result[0].message.chat.id`. Set it as
   `TELEGRAM_CHAT_ID` in Vercel.
4. **Monthly report data access** — In Google Cloud Console, create a
   service account, enable the **Google Analytics Data API**, and download
   a JSON key. In GA4 → **Admin → Property Access Management**, add the
   service account email as **Viewer**. Paste the whole JSON key as the
   `GA4_SERVICE_ACCOUNT_JSON` value in Vercel.
5. **Cron secret** — Set `CRON_SECRET` in Vercel to any long random string.
   `vercel.json` schedules `/api/monthly-report` on the 1st of each month
   at 01:00 UTC (09:00 Taipei). Vercel automatically sends the secret.
6. Redeploy after setting variables, then test: visit the site in a
   private window (Telegram alert should arrive), and check GA4 Realtime.
   Telegram alerts test: one alert per visitor session.

### How alerts work / privacy

- One Telegram alert per visitor session (30-minute client flag), with
  page, approximate country/city from Vercel geo headers, device class,
  referrer hostname, language, and Taipei time. No exact IP is shown,
  stored, or logged; server dedupe keeps only a hashed IP in memory
  (best-effort across serverless instances). Bots/crawlers are filtered.
- The monthly report compares the previous month with the one before:
  visitors, sessions, page views, top pages, top countries, devices.
- No visitor data is stored in this repo or any database by this code.

## Private dashboard (/dashboard)

A password-protected control room for aidra.in: GA4 visitors
(today / 7 days / 30 days, top pages, countries, devices), QR
contact-page views and contact-button taps, calling-card / vCard /
resume downloads, site health, monthly-report status, and quick
links. It is `noindex`, excluded from the sitemap, not linked from
the site, and the header, Crisp chat, GA tracking, and Telegram
visitor alerts are all disabled on it (so checking it never counts
as a visit).

- Set `DASHBOARD_PASSWORD` in Vercel (Secret, all environments) and
  redeploy. Without it, `/dashboard` only shows setup instructions —
  never open access. Signing in sets an httpOnly HMAC-signed cookie
  for 7 days; log out from the dashboard. Changing the password (or
  `CRON_SECRET`) signs out existing sessions.
- Numbers come from the GA4 Data API and need
  `GA4_SERVICE_ACCOUNT_JSON` (same key as the monthly report). Until
  that is set, the dashboard shows a "Connect GA4 data" panel plus
  site health and quick links.
- Tap/download counting uses GA4 events fired from the site:
  `contact_tap` (with a `method` parameter: messenger, line,
  whatsapp, telegram, gmail, tiktok, instagram),
  `calling_card_download`, `vcard_save`, and `resume_download`.
  Counting starts when this update goes live. For the per-method
  contact breakdown, register a GA4 custom dimension (Admin →
  Custom definitions → event scope, parameter `method`); the
  dashboard picks it up automatically once data flows.

<!-- dashboard redeploy -->

<!-- redeploy for Neon DATABASE_URL -->

<!-- redeploy for Resend env -->

<!-- redeploy -->

<!-- preview after neon cleanup -->
