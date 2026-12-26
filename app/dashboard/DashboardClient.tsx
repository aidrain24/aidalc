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

type HostMessage = {
  name: string;
  message: string;
  emoji?: string;
  country?: string;
};

type GuestbookData = {
  ok: boolean;
  configured: boolean;
  setupSteps: string[];
  host: HostMessage;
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

const GUESTBOOK_STATUS_STYLES: Record<GuestbookRecord["status"], string> = {
  pending: "border-sand/40 bg-sand/10 text-sand",
  approved: "border-accent/40 bg-accent/10 text-accent",
  hidden: "border-white/20 bg-white/[0.06] text-white/60",
  rejected: "border-red-300/30 bg-red-400/[0.08] text-red-200",
};

type GuestbookFilter = "all" | GuestbookRecord["status"];

function GuestbookPanel() {
  const router = useRouter();
  const [guestbook, setGuestbook] = useState<GuestbookData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [workingId, setWorkingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [filter, setFilter] = useState<GuestbookFilter>("pending");
  const [hostForm, setHostForm] = useState<HostMessage>({
    name: "",
    message: "",
    emoji: "",
    country: "",
  });
  const [hostDirty, setHostDirty] = useState(false);
  const [hostSaving, setHostSaving] = useState(false);
  const [hostSaved, setHostSaved] = useState(false);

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

  // Prefill the host editor from the server, but never overwrite
  // unsaved edits when the table reloads after a moderation action.
  useEffect(() => {
    if (guestbook?.host && !hostDirty) {
      setHostForm({
        name: guestbook.host.name,
        message: guestbook.host.message,
        emoji: guestbook.host.emoji ?? "",
        country: guestbook.host.country ?? "",
      });
    }
  }, [guestbook, hostDirty]);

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

  const saveHost = async () => {
    setHostSaving(true);
    setHostSaved(false);
    try {
      const res = await fetch("/api/dashboard/guestbook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "save_host", host: hostForm }),
      });
      if (res.status === 401) {
        router.refresh();
        return;
      }
      if (!res.ok) throw new Error(`Request failed (${res.status})`);
      setHostDirty(false);
      setHostSaved(true);
      await load();
    } catch {
      setError("The host message did not save. Refresh and try again.");
    } finally {
      setHostSaving(false);
    }
  };

  const filters: Array<{ id: GuestbookFilter; label: string; count: number }> =
    guestbook
      ? [
          {
            id: "all",
            label: "All",
            count:
              guestbook.counts.pending +
              guestbook.counts.approved +
              guestbook.counts.hidden +
              guestbook.counts.rejected,
          },
          { id: "pending", label: "Pending", count: guestbook.counts.pending },
          { id: "approved", label: "Approved", count: guestbook.counts.approved },
          { id: "hidden", label: "Hidden", count: guestbook.counts.hidden },
          { id: "rejected", label: "Rejected", count: guestbook.counts.rejected },
        ]
      : [];

  const entries: GuestbookRecord[] = !guestbook
    ? []
    : filter === "all"
      ? [
          ...guestbook.pending,
          ...guestbook.approved,
          ...guestbook.hidden,
          ...guestbook.rejected,
        ].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      : guestbook[filter];

  const emptyText =
    filter === "pending"
      ? "Nothing waiting. New messages will appear here, and Telegram will notify you with a link to this dashboard."
      : filter === "approved"
        ? "No database-approved messages yet."
        : filter === "hidden"
          ? "No hidden messages. Hiding an approved message takes it off the wall but keeps it here, ready to unhide."
          : filter === "rejected"
            ? "No rejected messages."
            : "No guestbook messages yet.";

  const hostInputClass =
    "min-h-11 w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-base text-white placeholder:text-white/35 focus:border-accent/60 focus:outline-none disabled:opacity-50";
  // Fitted Excel-table controls: every icon sits in the same 16px box
  // and every action button is the same 40px height, sized to its label.
  const iconClass =
    "inline-flex h-4 w-4 shrink-0 items-center justify-center text-[15px] leading-none";
  const actionButtonClass =
    "inline-flex h-10 min-h-10 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-3 text-xs font-semibold leading-none transition disabled:cursor-wait disabled:opacity-70 motion-reduce:transition-none";
  const toggleButtonClass =
    "inline-flex h-10 min-h-10 w-10 min-w-10 items-center justify-center rounded-full border transition disabled:cursor-wait disabled:opacity-70 motion-reduce:transition-none";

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

      {guestbook ? (
        <p className="mb-4 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-xs leading-relaxed text-white/55">
          {guestbook.configured
            ? "Database connected on this deployment. If approved messages or host edits do not appear on the live aidra.in guestbook, check that DATABASE_URL is enabled for the Production environment in Vercel, then redeploy production."
            : "Database not connected on this deployment. First check in Vercel that DATABASE_URL exists for the Production environment (not only Preview), then redeploy production."}
        </p>
      ) : null}

      {guestbook && !guestbook.configured ? (
        <div className="mb-6">
          <p className="text-sm leading-relaxed text-white/75">
            Database not connected yet. Guestbook messages still arrive on
            Telegram, but the moderation table and host-message editing here
            need a free Neon Postgres database. One step at a time:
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

      {guestbook ? (
        <div className="mb-6 rounded-2xl border border-accent/25 bg-white/[0.03] p-4">
          <h3 className="text-sm font-semibold text-white">
            Host welcome message
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-white/55">
            Pinned at the top of the guestbook wall. Edit and save — it
            updates on the site immediately, no deploy needed.
            {!guestbook.configured
              ? " Connect the database above to enable saving."
              : ""}
          </p>
          <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_5rem_1fr]">
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-white/60">
                Name
              </span>
              <input
                type="text"
                value={hostForm.name}
                maxLength={40}
                disabled={!guestbook.configured || hostSaving}
                onChange={(event) => {
                  setHostForm({ ...hostForm, name: event.target.value });
                  setHostDirty(true);
                  setHostSaved(false);
                }}
                className={hostInputClass}
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-white/60">
                Emoji
              </span>
              <input
                type="text"
                value={hostForm.emoji ?? ""}
                maxLength={8}
                disabled={!guestbook.configured || hostSaving}
                onChange={(event) => {
                  setHostForm({ ...hostForm, emoji: event.target.value });
                  setHostDirty(true);
                  setHostSaved(false);
                }}
                className={hostInputClass}
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-white/60">
                Country
              </span>
              <input
                type="text"
                value={hostForm.country ?? ""}
                maxLength={40}
                disabled={!guestbook.configured || hostSaving}
                onChange={(event) => {
                  setHostForm({ ...hostForm, country: event.target.value });
                  setHostDirty(true);
                  setHostSaved(false);
                }}
                className={hostInputClass}
              />
            </label>
          </div>
          <label className="mt-3 block">
            <span className="mb-1 block text-xs font-semibold text-white/60">
              Message
            </span>
            <textarea
              value={hostForm.message}
              maxLength={1000}
              rows={3}
              disabled={!guestbook.configured || hostSaving}
              onChange={(event) => {
                setHostForm({ ...hostForm, message: event.target.value });
                setHostDirty(true);
                setHostSaved(false);
              }}
              className={`${hostInputClass} resize-y leading-relaxed`}
            />
          </label>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={
                !guestbook.configured ||
                hostSaving ||
                !hostForm.name.trim() ||
                !hostForm.message.trim()
              }
              onClick={() => void saveHost()}
              className="btn-primary flex min-h-11 items-center rounded-full px-5 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none"
            >
              {hostSaving ? "Saving…" : "Save host message"}
            </button>
            {hostSaved ? (
              <span className="text-sm text-accent" aria-live="polite">
                Saved — live on the guestbook wall ✅
              </span>
            ) : null}
          </div>
        </div>
      ) : null}

      {guestbook?.configured ? (
        <div>
          <div
            role="tablist"
            aria-label="Filter guestbook messages by status"
            className="flex flex-wrap gap-2"
          >
            {filters.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={filter === item.id}
                onClick={() => {
                  setFilter(item.id);
                  setConfirmDeleteId(null);
                }}
                className={`flex h-10 min-h-10 items-center gap-2 whitespace-nowrap rounded-full px-3.5 text-sm font-semibold leading-none transition motion-reduce:transition-none ${
                  filter === item.id
                    ? "bg-accent text-ink"
                    : "border border-white/15 bg-white/[0.04] text-white/85 hover:border-accent/50 hover:text-white"
                }`}
              >
                {item.label}
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-bold tabular-nums ${
                    item.id === "pending" && item.count > 0
                      ? "bg-sand text-ink"
                      : filter === item.id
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
            <>
              <p className="mt-3 text-xs text-white/45 sm:hidden">
                Swipe the table sideways to see all columns.
              </p>
              <div className="mt-2 max-h-[34rem] overflow-auto rounded-2xl border border-white/[0.08]">
                <table className="w-full min-w-[880px] table-fixed border-collapse text-left text-sm">
                  <colgroup>
                    <col className="w-14" />
                    <col className="w-36" />
                    <col />
                    <col className="w-[5.5rem]" />
                    <col className="w-[8.5rem]" />
                    <col className="w-[6.5rem]" />
                    <col className="w-[17.5rem]" />
                  </colgroup>
                  <thead className="sticky top-0 z-10">
                    <tr className="bg-[#1d1628] text-[11px] font-semibold uppercase tracking-[0.14em] text-white/55 [&>th]:whitespace-nowrap [&>th]:px-2.5 [&>th]:py-2.5">
                      <th scope="col" className="text-center">
                        Hide
                      </th>
                      <th scope="col">
                        Name
                      </th>
                      <th scope="col">
                        Message
                      </th>
                      <th scope="col">
                        Country
                      </th>
                      <th scope="col">
                        Date
                      </th>
                      <th scope="col">
                        Status
                      </th>
                      <th scope="col" className="text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {entries.map((entry) => {
                      const working = workingId === entry.id;
                      const confirming = confirmDeleteId === entry.id;
                      return (
                        <tr
                          key={entry.id}
                          className={`border-t border-white/[0.06] align-middle transition-colors hover:bg-white/[0.04] [&>td]:px-2.5 [&>td]:py-2 ${
                            entry.status === "pending"
                              ? "bg-sand/[0.04]"
                              : "odd:bg-white/[0.015]"
                          }`}
                        >
                          {/* Left: hide / unhide toggle */}
                          <td className="text-center">
                            {entry.status === "approved" ? (
                              <button
                                type="button"
                                disabled={working}
                                onClick={() => void act(entry.id, "hide")}
                                aria-label={`Hide message from ${entry.name}`}
                                title="Hide from the wall (kept in database)"
                                className={`${toggleButtonClass} border-white/15 bg-white/[0.04] hover:border-accent/50`}
                              >
                                <span className={iconClass} aria-hidden="true">🙈</span>
                              </button>
                            ) : entry.status === "hidden" ? (
                              <button
                                type="button"
                                disabled={working}
                                onClick={() => void act(entry.id, "show")}
                                aria-label={`Unhide message from ${entry.name}`}
                                title="Unhide — show on the wall again"
                                className={`${toggleButtonClass} border-accent/40 bg-accent/10 hover:border-accent`}
                              >
                                <span className={iconClass} aria-hidden="true">👁</span>
                              </button>
                            ) : (
                              <span
                                className="inline-flex h-10 min-h-10 w-10 min-w-10 items-center justify-center text-white/25"
                                title={
                                  entry.status === "pending"
                                    ? "Approve first, then you can hide it"
                                    : "Rejected messages are not on the wall"
                                }
                                aria-hidden="true"
                              >
                                —
                              </span>
                            )}
                          </td>
                          <td>
                            <span className="flex items-start gap-1.5 font-semibold text-white">
                              {entry.emoji ? (
                                <span className={iconClass} aria-hidden="true">{entry.emoji}</span>
                              ) : null}
                              <span className="min-w-0 break-words">
                                {entry.name}
                              </span>
                            </span>
                          </td>
                          <td>
                            <p className="whitespace-pre-wrap break-words leading-relaxed text-white/85">
                              {entry.message}
                            </p>
                          </td>
                          <td className="whitespace-nowrap text-white/60">
                            {entry.country ?? "—"}
                          </td>
                          <td className="whitespace-nowrap text-white/50">
                            {formatGuestbookDate(entry.createdAt)}
                          </td>
                          <td className="whitespace-nowrap">
                            <span
                              className={`inline-flex h-6 items-center whitespace-nowrap rounded-full border px-2.5 text-[11px] font-bold uppercase leading-none tracking-wider ${GUESTBOOK_STATUS_STYLES[entry.status]}`}
                            >
                              {entry.status}
                            </span>
                          </td>
                          {/* Right: status actions */}
                          <td>
                            {confirming ? (
                              <div className="flex flex-col items-end gap-1.5">
                                <span className="text-xs font-semibold text-red-200">
                                  Delete forever?
                                </span>
                                <div className="flex flex-nowrap gap-1.5">
                                  <button
                                    type="button"
                                    disabled={working}
                                    onClick={() => void act(entry.id, "delete")}
                                    className={`${actionButtonClass} bg-red-400 font-bold text-ink`}
                                  >
                                    {working ? "Deleting…" : "Yes, delete"}
                                  </button>
                                  <button
                                    type="button"
                                    disabled={working}
                                    onClick={() => setConfirmDeleteId(null)}
                                    className={`${actionButtonClass} border border-white/15 bg-white/[0.04] text-white/85 hover:border-accent/50`}
                                  >
                                    Cancel
                                  </button>
                                </div>
                                <span className="text-[11px] text-red-200/70">
                                  Cannot be undone.
                                </span>
                              </div>
                            ) : (
                              <div className="flex flex-nowrap items-center justify-end gap-1.5">
                                {entry.status !== "approved" ? (
                                  <button
                                    type="button"
                                    disabled={working}
                                    onClick={() => void act(entry.id, "approve")}
                                    title={
                                      entry.status === "hidden"
                                        ? "Approve — show on the wall again"
                                        : "Approve — publish on the wall"
                                    }
                                    className={`btn-primary ${actionButtonClass}`}
                                  >
                                    {working ? (
                                      "Working…"
                                    ) : (
                                      <>
                                        <span className={iconClass} aria-hidden="true">✅</span>
                                        Approve
                                      </>
                                    )}
                                  </button>
                                ) : null}
                                {entry.status === "pending" ||
                                entry.status === "approved" ? (
                                  <button
                                    type="button"
                                    disabled={working}
                                    onClick={() => void act(entry.id, "reject")}
                                    title={
                                      entry.status === "approved"
                                        ? "Reject — remove from the wall"
                                        : "Reject — do not publish"
                                    }
                                    className={`${actionButtonClass} border border-white/15 bg-white/[0.04] text-white/85 hover:border-red-300/50 hover:text-white`}
                                  >
                                    <span className={iconClass} aria-hidden="true">❌</span>
                                    Reject
                                  </button>
                                ) : null}
                                <button
                                  type="button"
                                  disabled={working}
                                  onClick={() => setConfirmDeleteId(entry.id)}
                                  title="Delete forever from the database"
                                  className={`${actionButtonClass} border border-red-300/30 bg-red-400/[0.06] text-red-200 hover:border-red-300/60 hover:text-white`}
                                >
                                  <span className={iconClass} aria-hidden="true">🗑</span>
                                  Delete
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
          <p className="mt-4 text-xs text-white/50">
            Left column hides/unhides approved messages; right side approves,
            rejects, or deletes. The first guestbook message is built into
            the site, so it does not appear in this table.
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
