"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";

/* Types mirror app/api/dashboard/data/route.ts + app/lib/ga4.ts. */

type RangeTotals = { users: number; sessions: number; pageViews: number };

type Stats = {
  ranges: {
    today: RangeTotals;
    last7Days: RangeTotals;
    last30Days: RangeTotals;
  };
  topPages: Array<{ page: string; views: number }>;
  topCountries: Array<{ country: string; users: number }>;
  devices: Array<{ device: string; users: number }>;
  contactPageViews: number;
  resumePageViews: number;
  events: Record<string, number>;
  contactTapMethods: Array<{ method: string; taps: number }> | null;
};

type Health = {
  telegramConfigured: boolean;
  gaTrackingConfigured: boolean;
  gaDataConfigured: boolean;
  cronConfigured: boolean;
  environment: string;
  branch: string | null;
  commit: string | null;
  region: string | null;
  serverTimeTaipei: string;
};

type DashboardData = {
  ok: boolean;
  configured: boolean;
  setupSteps: string[];
  stats: Stats | null;
  statsError?: string;
  health: Health;
  monthlyReport: { ready: boolean; schedule: string; nextRunTaipei: string };
};


type GuestbookRecord = {
  id: string;
  name: string;
  message: string;
  emoji: string | null;
  country: string | null;
  status: "pending" | "approved" | "hidden" | "rejected";
  createdAt: string;
  decidedAt: string | null;
};

type GuestbookData = {
  ok: boolean;
  configured: boolean;
  setupSteps: string[];
  pending: GuestbookRecord[];
  approved: GuestbookRecord[];
  hidden: GuestbookRecord[];
  rejected: GuestbookRecord[];
  counts: { pending: number; approved: number; hidden: number; rejected: number };
};

const QUICK_LINKS = [
  { label: "Google Analytics", href: "https://analytics.google.com" },
  { label: "Vercel project", href: "https://vercel.com/aidrains-projects/aidalc" },
  { label: "GitHub repo", href: "https://github.com/aidrain24/aidalc" },
  { label: "Crisp inbox", href: "https://app.crisp.chat" },
  { label: "Telegram @aidalc_bot", href: "https://t.me/aidalc_bot" },
  { label: "aidra.in", href: "https://www.aidra.in" },
];

function Panel({
  title,
  eyebrow,
  children,
  className = "",
}: {
  title: string;
  eyebrow?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`glass-panel min-w-0 rounded-3xl p-5 sm:p-6 ${className}`}>
      {eyebrow ? (
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-accent">
          {eyebrow}
        </p>
      ) : null}
      <h2 className="mt-1 text-lg font-semibold text-white">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function BarList({
  items,
  emptyText,
}: {
  items: Array<{ label: string; value: number }>;
  emptyText: string;
}) {
  if (items.length === 0) {
    return <p className="text-sm text-white/55">{emptyText}</p>;
  }
  const max = Math.max(...items.map((i) => i.value), 1);
  return (
    <ul className="flex flex-col gap-3">
      {items.map((item) => (
        <li key={item.label} className="min-w-0">
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="min-w-0 truncate text-white/85">{item.label}</span>
            <span className="shrink-0 font-semibold tabular-nums text-white">
              {item.value.toLocaleString()}
            </span>
          </div>
          <div
            aria-hidden="true"
            className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/[0.07]"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-accent to-sand transition-[width] duration-500 motion-reduce:transition-none"
              style={{ width: `${Math.max(3, (item.value / max) * 100)}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

function StatCard({
  label,
  totals,
}: {
  label: string;
  totals: RangeTotals;
}) {
  return (
    <div className="glass-panel gradient-ring min-w-0 rounded-3xl p-5">
      <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-accent">
        {label}
      </p>
      <p className="mt-2 text-4xl font-bold tabular-nums text-white">
        {totals.users.toLocaleString()}
        <span className="ml-2 text-sm font-medium text-white/55">visitors</span>
      </p>
      <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-white/70">
        <div className="flex gap-1.5">
          <dt>Sessions</dt>
          <dd className="font-semibold tabular-nums text-white">
            {totals.sessions.toLocaleString()}
          </dd>
        </div>
        <div className="flex gap-1.5">
          <dt>Page views</dt>
          <dd className="font-semibold tabular-nums text-white">
            {totals.pageViews.toLocaleString()}
          </dd>
        </div>
      </dl>
    </div>
  );
}

function BigNumber({
  label,
  value,
  hint,
}: {
  label: string;
  value: number;
  hint?: string;
}) {
  return (
    <div className="min-w-0 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4">
      <p className="text-3xl font-bold tabular-nums text-white">
        {value.toLocaleString()}
      </p>
      <p className="mt-1 text-sm font-medium text-white/80">{label}</p>
      {hint ? <p className="mt-0.5 text-xs text-white/50">{hint}</p> : null}
    </div>
  );
}

function StatusRow({ label, ok, detail }: { label: string; ok: boolean; detail?: string }) {
  return (
    <li className="flex min-w-0 items-center justify-between gap-3 text-sm">
      <span className="flex min-w-0 items-center gap-2.5 text-white/85">
        <span
          aria-hidden="true"
          className={`h-2 w-2 shrink-0 rounded-full ${ok ? "status-dot bg-accent" : "bg-sand"}`}
        />
        <span className="truncate">{label}</span>
      </span>
      <span className="shrink-0 text-right font-medium text-white/60">
        {detail ?? (ok ? "On" : "Not set up")}
      </span>
    </li>
  );
}


function formatGuestbookDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Taipei",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function GuestbookPanel() {
  const router = useRouter();
  const [guestbook, setGuestbook] = useState<GuestbookData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [workingId, setWorkingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [tab, setTab] = useState<"pending" | "approved" | "hidden" | "rejected">("pending");

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/dashboard/guestbook", { cache: "no-store" });
      if (res.status === 401) {
        router.refresh();
        return;
      }
      if (!res.ok) throw new Error(`Request failed (${res.status})`);
      setGuestbook((await res.json()) as GuestbookData);
      setError(null);
    } catch {
      setError("Could not load guestbook messages. Refresh to try again.");
    }
  }, [router]);

  useEffect(() => {
    void load();
  }, [load]);

  const act = async (
    id: string,
    action: "approve" | "reject" | "hide" | "show" | "delete"
  ) => {
    setWorkingId(id);
    try {
      const res = await fetch("/api/dashboard/guestbook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action }),
      });
      if (res.status === 401) {
        router.refresh();
        return;
      }
      if (!res.ok) throw new Error(`Request failed (${res.status})`);
      setConfirmDeleteId(null);
      await load();
    } catch {
      setError("That action did not go through. Refresh and try again.");
    } finally {
      setWorkingId(null);
    }
  };

  const tabs: Array<{
    id: "pending" | "approved" | "hidden" | "rejected";
    label: string;
    count: number;
  }> = guestbook
    ? [
        { id: "pending", label: "Pending", count: guestbook.counts.pending },
        { id: "approved", label: "Approved", count: guestbook.counts.approved },
        { id: "hidden", label: "Hidden", count: guestbook.counts.hidden },
        { id: "rejected", label: "Rejected", count: guestbook.counts.rejected },
      ]
    : [];
  const entries = guestbook ? guestbook[tab] : [];
  const emptyText =
    tab === "pending"
      ? "Nothing waiting. New messages will appear here, and Telegram will notify you with a link to this dashboard."
      : tab === "approved"
        ? "No database-approved messages yet. (The host welcome and first message on the wall are built-in and cannot be hidden or deleted here.)"
        : tab === "hidden"
          ? "No hidden messages. Hiding an approved message takes it off the wall but keeps it here, ready to show again."
          : "No rejected messages.";

  return (
    <Panel title="Guestbook approvals" eyebrow="📖 Guestbook">
      {error ? (
        <p role="alert" className="mb-4 text-sm text-sand">
          {error}
        </p>
      ) : null}

      {!guestbook && !error ? (
        <p className="text-sm text-white/70" aria-live="polite">
          Loading guestbook…
        </p>
      ) : null}

      {guestbook && !guestbook.configured ? (
        <div>
          <p className="text-sm leading-relaxed text-white/75">
            Database not connected yet. Guestbook messages still arrive on
            Telegram, but Approve / Hide / Reject / Delete here needs a free Neon
            Postgres database. One step at a time:
          </p>
          <ol className="mt-4 flex list-decimal flex-col gap-2.5 pl-5 text-sm leading-relaxed text-white/80">
            {guestbook.setupSteps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <p className="mt-4 text-xs text-white/50">
            No secret to type or paste — Vercel adds DATABASE_URL for you.
          </p>
        </div>
      ) : null}

      {guestbook?.configured ? (
        <div>
          <div
            role="tablist"
            aria-label="Guestbook messages by status"
            className="flex flex-wrap gap-2"
          >
            {tabs.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={tab === item.id}
                onClick={() => {
                  setTab(item.id);
                  setConfirmDeleteId(null);
                }}
                className={`flex min-h-11 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition motion-reduce:transition-none ${
                  tab === item.id
                    ? "bg-accent text-ink"
                    : "border border-white/15 bg-white/[0.04] text-white/85 hover:border-accent/50 hover:text-white"
                }`}
              >
                {item.label}
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-bold tabular-nums ${
                    item.id === "pending" && item.count > 0
                      ? "bg-sand text-ink"
                      : tab === item.id
                        ? "bg-ink/15 text-ink"
                        : "border border-white/15 text-white/60"
                  }`}
                >
                  {item.count}
                </span>
              </button>
            ))}
          </div>

          {entries.length === 0 ? (
            <p className="mt-4 text-sm text-white/55">{emptyText}</p>
          ) : (
            <ul className="mt-4 flex flex-col gap-3">
              {entries.map((entry) => (
                <li
                  key={entry.id}
                  className={`min-w-0 rounded-2xl border bg-white/[0.03] p-4 ${
                    entry.status === "pending"
                      ? "border-sand/25"
                      : "border-white/[0.08]"
                  }`}
                >
                  <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                    {entry.emoji ? (
                      <span aria-hidden="true">{entry.emoji}</span>
                    ) : null}
                    <span className="font-semibold text-white">{entry.name}</span>
                    {entry.country ? (
                      <span className="text-xs text-white/55">{entry.country}</span>
                    ) : null}
                    <span className="ml-auto text-xs text-white/45">
                      {formatGuestbookDate(entry.createdAt)}
                    </span>
                  </p>
                  <p className="mt-2 whitespace-pre-wrap break-words text-[15px] leading-relaxed text-white/85">
                    {entry.message}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {entry.status === "pending" ? (
                      <>
                        <button
                          type="button"
                          disabled={workingId === entry.id}
                          onClick={() => void act(entry.id, "approve")}
                          className="btn-primary flex min-h-11 items-center rounded-full px-5 py-2 text-sm font-semibold transition disabled:cursor-wait disabled:opacity-70 motion-reduce:transition-none"
                        >
                          {workingId === entry.id ? "Working…" : "✅ Approve"}
                        </button>
                        <button
                          type="button"
                          disabled={workingId === entry.id}
                          onClick={() => void act(entry.id, "reject")}
                          className="flex min-h-11 items-center rounded-full border border-white/15 bg-white/[0.04] px-5 py-2 text-sm font-semibold text-white/85 transition hover:border-red-300/50 hover:text-white disabled:cursor-wait disabled:opacity-70 motion-reduce:transition-none"
                        >
                          ❌ Reject
                        </button>
                      </>
                    ) : null}
                    {entry.status === "approved" ? (
                      <>
                        <button
                          type="button"
                          disabled={workingId === entry.id}
                          onClick={() => void act(entry.id, "hide")}
                          className="flex min-h-11 items-center rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-sm font-semibold text-white/75 transition hover:border-accent/50 hover:text-white disabled:cursor-wait disabled:opacity-70 motion-reduce:transition-none"
                        >
                          🙈 Hide
                        </button>
                        <button
                          type="button"
                          disabled={workingId === entry.id}
                          onClick={() => void act(entry.id, "reject")}
                        className="flex min-h-11 items-center rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-sm font-semibold text-white/75 transition hover:border-red-300/50 hover:text-white disabled:cursor-wait disabled:opacity-70 motion-reduce:transition-none"
                      >
                          Remove from wall
                        </button>
                      </>
                    ) : null}
                    {entry.status === "hidden" ? (
                      <button
                        type="button"
                        disabled={workingId === entry.id}
                        onClick={() => void act(entry.id, "show")}
                        className="btn-primary flex min-h-11 items-center rounded-full px-4 py-2 text-sm font-semibold transition disabled:cursor-wait disabled:opacity-70 motion-reduce:transition-none"
                      >
                        👁 Show again
                      </button>
                    ) : null}
                    {entry.status === "rejected" ? (
                      <button
                        type="button"
                        disabled={workingId === entry.id}
                        onClick={() => void act(entry.id, "approve")}
                        className="flex min-h-11 items-center rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-sm font-semibold text-white/75 transition hover:border-accent/50 hover:text-white disabled:cursor-wait disabled:opacity-70 motion-reduce:transition-none"
                      >
                        Approve instead
                      </button>
                    ) : null}
                    {confirmDeleteId === entry.id ? (
                      <>
                        <button
                          type="button"
                          disabled={workingId === entry.id}
                          onClick={() => void act(entry.id, "delete")}
                          className="flex min-h-11 items-center rounded-full bg-red-400 px-4 py-2 text-sm font-bold text-ink transition disabled:cursor-wait disabled:opacity-70 motion-reduce:transition-none"
                        >
                          {workingId === entry.id
                            ? "Deleting…"
                            : "Yes, delete forever"}
                        </button>
                        <button
                          type="button"
                          disabled={workingId === entry.id}
                          onClick={() => setConfirmDeleteId(null)}
                          className="flex min-h-11 items-center rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-sm font-semibold text-white/85 transition hover:border-accent/50 hover:text-white motion-reduce:transition-none"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        disabled={workingId === entry.id}
                        onClick={() => setConfirmDeleteId(entry.id)}
                        className="flex min-h-11 items-center rounded-full border border-red-300/30 bg-red-400/[0.06] px-4 py-2 text-sm font-semibold text-red-200 transition hover:border-red-300/60 hover:text-white disabled:cursor-wait disabled:opacity-70 motion-reduce:transition-none"
                      >
                        🗑 Delete
                      </button>
                    )}
                  </div>
                  {confirmDeleteId === entry.id ? (
                    <p className="mt-2 text-xs text-red-200/80">
                      This permanently deletes the message from the database.
                      It cannot be undone.
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
          <p className="mt-4 text-xs text-white/50">
            The host welcome note and the first guestbook message are
            built into the site, so they do not appear here and cannot be
            hidden or deleted from the dashboard.
          </p>
        </div>
      ) : null}
    </Panel>
  );
}

export default function DashboardClient() {
  const router = useRouter();
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await fetch("/api/dashboard/data", { cache: "no-store" });
      if (res.status === 401) {
        router.refresh(); // session expired -> page shows login again
        return;
      }
      if (!res.ok) throw new Error(`Request failed (${res.status})`);
      setData((await res.json()) as DashboardData);
      setError(null);
    } catch {
      setError("Could not load dashboard data. Check your connection and refresh.");
    } finally {
      setRefreshing(false);
    }
  }, [router]);

  useEffect(() => {
    void load();
  }, [load]);

  const logout = async () => {
    await fetch("/api/dashboard/logout", { method: "POST" }).catch(() => {});
    router.refresh();
  };

  const stats = data?.stats ?? null;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => void load()}
          disabled={refreshing}
          className="btn-primary flex min-h-11 items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition disabled:cursor-wait disabled:opacity-70 motion-reduce:transition-none"
        >
          {refreshing ? "Refreshing…" : "Refresh data"}
        </button>
        <button
          type="button"
          onClick={() => void logout()}
          className="flex min-h-11 items-center rounded-full border border-white/15 bg-white/[0.04] px-5 py-2 text-sm font-semibold text-white/85 transition hover:border-accent/50 hover:text-white motion-reduce:transition-none"
        >
          Log out
        </button>
        {data ? (
          <p className="text-xs text-white/50">
            Server time (Taipei): {data.health.serverTimeTaipei}
          </p>
        ) : null}
      </div>

      {error ? (
        <p role="alert" className="glass-panel rounded-3xl p-5 text-sm text-white/85">
          {error}
        </p>
      ) : null}

      {!data && !error ? (
        <p className="glass-panel rounded-3xl p-6 text-sm text-white/70" aria-live="polite">
          Loading your dashboard…
        </p>
      ) : null}

      {data && !data.configured ? (
        <Panel title="Connect GA4 data" eyebrow="One setup left">
          <p className="text-sm leading-relaxed text-white/75">
            Visitor tracking and Telegram alerts are already live. To show
            numbers here (and send the monthly report), the site needs a
            Google service account key. One step at a time:
          </p>
          <ol className="mt-4 flex list-decimal flex-col gap-2.5 pl-5 text-sm leading-relaxed text-white/80">
            {data.setupSteps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <p className="mt-4 text-xs text-white/50">
            Never paste the JSON key in chat — it goes only into Vercel.
          </p>
        </Panel>
      ) : null}

      {data?.statsError ? (
        <Panel title="GA4 data could not be loaded" eyebrow="Analytics">
          <p className="text-sm leading-relaxed text-white/75">
            Google returned an error ({data.statsError}). Common causes: the
            service account email is not yet a Viewer on the GA4 property, or
            the Google Analytics Data API is not enabled. Everything else on
            this page still works.
          </p>
        </Panel>
      ) : null}

      <GuestbookPanel />

      {stats ? (
        <>
          <div className="grid gap-5 sm:grid-cols-3">
            <StatCard label="Today" totals={stats.ranges.today} />
            <StatCard label="Last 7 days" totals={stats.ranges.last7Days} />
            <StatCard label="Last 30 days" totals={stats.ranges.last30Days} />
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            <Panel title="Top pages" eyebrow="Last 30 days">
              <BarList
                items={stats.topPages.map((p) => ({ label: p.page, value: p.views }))}
                emptyText="No page views recorded yet."
              />
            </Panel>
            <Panel title="Top countries" eyebrow="Last 30 days">
              <BarList
                items={stats.topCountries.map((c) => ({
                  label: c.country,
                  value: c.users,
                }))}
                emptyText="No visitor countries yet."
              />
            </Panel>
            <Panel title="Devices" eyebrow="Last 30 days">
              <BarList
                items={stats.devices.map((d) => ({ label: d.device, value: d.users }))}
                emptyText="No device data yet."
              />
            </Panel>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <Panel title="QR contact page" eyebrow="Last 30 days">
              <div className="grid grid-cols-2 gap-3">
                <BigNumber
                  label="/contactme views"
                  value={stats.contactPageViews}
                  hint="QR scans + direct opens"
                />
                <BigNumber
                  label="Contact button taps"
                  value={stats.events.contact_tap ?? 0}
                  hint="All methods combined"
                />
              </div>
              <div className="mt-5">
                {stats.contactTapMethods ? (
                  <BarList
                    items={stats.contactTapMethods.map((m) => ({
                      label: m.method,
                      value: m.taps,
                    }))}
                    emptyText="No contact taps recorded yet."
                  />
                ) : (
                  <p className="text-xs leading-relaxed text-white/50">
                    Per-method breakdown (Messenger vs LINE vs WhatsApp…)
                    appears after registering a GA4 custom dimension for the{" "}
                    <code className="text-white/70">method</code> event
                    parameter: GA4 → Admin → Custom definitions → Create
                    custom dimension (event scope, parameter{" "}
                    <code className="text-white/70">method</code>).
                  </p>
                )}
              </div>
            </Panel>

            <Panel title="Downloads & resume" eyebrow="Last 30 days">
              <div className="grid grid-cols-2 gap-3">
                <BigNumber
                  label="Calling card PDF"
                  value={stats.events.calling_card_download ?? 0}
                  hint="One-page front + back"
                />
                <BigNumber
                  label="Save my contact"
                  value={stats.events.vcard_save ?? 0}
                  hint="vCard downloads"
                />
                <BigNumber
                  label="/myresume views"
                  value={stats.resumePageViews}
                  hint="Direct-link page"
                />
                <BigNumber
                  label="Resume PDF"
                  value={stats.events.resume_download ?? 0}
                  hint="Downloads"
                />
              </div>
              <p className="mt-4 text-xs text-white/50">
                Tap/download counting starts from when this dashboard update
                goes live; GA4 can take a few hours to show new events.
              </p>
            </Panel>
          </div>
        </>
      ) : null}

      {data ? (
        <div className="grid gap-5 lg:grid-cols-2">
          <Panel title="Site health" eyebrow="aidra.in">
            <ul className="flex flex-col gap-3">
              <StatusRow label="GA4 visitor tracking" ok={data.health.gaTrackingConfigured} />
              <StatusRow label="Telegram visitor alerts" ok={data.health.telegramConfigured} />
              <StatusRow label="GA4 data access (dashboard + report)" ok={data.health.gaDataConfigured} />
              <StatusRow label="Monthly report cron secret" ok={data.health.cronConfigured} />
              <StatusRow
                label="Deployment"
                ok={Boolean(data.health.commit)}
                detail={
                  data.health.commit
                    ? `${data.health.environment} · ${data.health.commit}${data.health.branch ? ` · ${data.health.branch}` : ""}`
                    : data.health.environment
                }
              />
              {data.health.region ? (
                <StatusRow label="Server region" ok detail={data.health.region} />
              ) : null}
            </ul>
          </Panel>

          <Panel title="Monthly report" eyebrow="Telegram">
            <ul className="flex flex-col gap-3">
              <StatusRow
                label="Report status"
                ok={data.monthlyReport.ready}
                detail={data.monthlyReport.ready ? "Ready" : "Waiting for GA4 data access"}
              />
              <StatusRow label="Schedule" ok detail={data.monthlyReport.schedule} />
              <StatusRow label="Next run" ok detail={data.monthlyReport.nextRunTaipei} />
            </ul>
            <p className="mt-4 text-xs leading-relaxed text-white/50">
              Sent by @aidalc_bot: visitors, sessions, page views, top
              pages/countries/devices, and growth vs the month before.
            </p>
          </Panel>
        </div>
      ) : null}

      <Panel title="Quick links" eyebrow="Control room">
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {QUICK_LINKS.map((link) => (
            <li key={link.label} className="min-w-0">
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-center text-sm font-semibold text-white/85 transition hover:border-accent/50 hover:text-white motion-reduce:transition-none"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}

export function DashboardLogin() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [state, setState] = useState<"idle" | "working" | "error">("idle");
  const [message, setMessage] = useState<string | null>(null);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!password || state === "working") return;
    setState("working");
    setMessage(null);
    try {
      const res = await fetch("/api/dashboard/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        setPassword("");
        router.refresh();
        return;
      }
      const body = (await res.json().catch(() => null)) as {
        error?: string;
      } | null;
      setMessage(
        body?.error === "too_many_attempts"
          ? "Too many tries — wait 15 minutes and try again."
          : "Wrong password. Try again."
      );
      setState("error");
    } catch {
      setMessage("Could not reach the server. Try again.");
      setState("error");
    }
  };

  return (
    <form
      onSubmit={submit}
      className="glass-panel gradient-ring mx-auto w-full max-w-md rounded-3xl p-6 sm:p-8"
    >
      <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-accent">
        Private
      </p>
      <h2 className="mt-1 text-xl font-semibold text-white">
        Enter your dashboard password
      </h2>
      <label htmlFor="dashboard-password" className="mt-5 block text-sm text-white/70">
        Password
      </label>
      <input
        id="dashboard-password"
        type="password"
        autoComplete="current-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="mt-2 min-h-12 w-full rounded-2xl border border-white/15 bg-ink/60 px-4 py-3 text-base text-white placeholder:text-white/35 focus:border-accent/60 focus:outline-none"
        placeholder="••••••••••"
      />
      {message ? (
        <p role="alert" className="mt-3 text-sm text-sand">
          {message}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={state === "working" || !password}
        className="btn-primary mt-5 flex min-h-12 w-full items-center justify-center rounded-2xl px-5 py-3 font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none"
      >
        {state === "working" ? "Checking…" : "Open dashboard"}
      </button>
      <p className="mt-4 text-xs leading-relaxed text-white/50">
        Stays signed in for 7 days on this device.
      </p>
    </form>
  );
}
