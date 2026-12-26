import { NextRequest, NextResponse } from "next/server";
import {
  DASHBOARD_COOKIE,
  verifyDashboardCookie,
} from "@/app/lib/dashboardAuth";
import {
  decideGuestbook,
  deleteGuestbook,
  getHostGuestbookMessage,
  guestbookCounts,
  guestbookDbConfigured,
  listApprovedGuestbook,
  listHiddenGuestbook,
  listPendingGuestbook,
  listRejectedGuestbook,
  saveHostGuestbookMessage,
} from "@/app/lib/guestbookDb";
import { HOST_GUESTBOOK_MESSAGE } from "@/app/data/guestbook";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Guestbook moderation for the private dashboard.
 * Same signed-cookie auth as /api/dashboard/data; responses are
 * never cached. Without DATABASE_URL it reports configured:false so
 * the dashboard can show setup steps instead of breaking.
 */

const HEADERS = { "Cache-Control": "no-store" };

const SETUP_STEPS = [
  "First check: in Vercel → aidalc → Settings → Environment Variables, confirm DATABASE_URL exists for the Production environment (not only Preview/Development), then redeploy production (Deployments → ⋯ → Redeploy) and refresh this dashboard.",
  "If there is no database yet: Vercel → aidalc project → Storage tab → Create Database → Neon (Postgres), free plan.",
  "Connect it to the aidalc project (all environments). Vercel adds DATABASE_URL automatically — you do not type any secret.",
  "Redeploy the site (Deployments → ⋯ → Redeploy), then refresh this dashboard.",
  "New guestbook messages will appear in the moderation table here (hide/unhide on the left, approve/reject/delete on the right), you can edit your host welcome message, and Telegram will send you the dashboard link each time.",
];

function unauthorized() {
  return NextResponse.json(
    { ok: false, error: "unauthorized" },
    { status: 401, headers: HEADERS }
  );
}

function isAuthed(req: NextRequest): boolean {
  return verifyDashboardCookie(req.cookies.get(DASHBOARD_COOKIE)?.value);
}

export async function GET(req: NextRequest) {
  if (!isAuthed(req)) return unauthorized();

  if (!guestbookDbConfigured()) {
    return NextResponse.json(
      {
        ok: true,
        configured: false,
        setupSteps: SETUP_STEPS,
        host: HOST_GUESTBOOK_MESSAGE,
        pending: [],
        approved: [],
        hidden: [],
        rejected: [],
        counts: { pending: 0, approved: 0, hidden: 0, rejected: 0 },
      },
      { headers: HEADERS }
    );
  }

  try {
    const [pending, approved, hidden, rejected, counts, host] =
      await Promise.all([
        listPendingGuestbook(),
        listApprovedGuestbook(50),
        listHiddenGuestbook(50),
        listRejectedGuestbook(50),
        guestbookCounts(),
        getHostGuestbookMessage(),
      ]);
    return NextResponse.json(
      {
        ok: true,
        configured: true,
        setupSteps: [],
        // Saved host message, or the static seed until first edit.
        host: host ?? HOST_GUESTBOOK_MESSAGE,
        pending,
        approved,
        hidden,
        rejected,
        counts,
      },
      { headers: HEADERS }
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "database_error" },
      { status: 502, headers: HEADERS }
    );
  }
}

export async function POST(req: NextRequest) {
  if (!isAuthed(req)) return unauthorized();

  if (!guestbookDbConfigured()) {
    return NextResponse.json(
      { ok: false, error: "not_configured" },
      { status: 503, headers: HEADERS }
    );
  }

  const body = (await req.json().catch(() => null)) as {
    id?: unknown;
    action?: unknown;
    host?: {
      name?: unknown;
      message?: unknown;
      emoji?: unknown;
      country?: unknown;
    };
  } | null;
  const action = body?.action;

  if (action === "save_host") {
    const name =
      typeof body?.host?.name === "string" ? body.host.name.trim() : "";
    const message =
      typeof body?.host?.message === "string" ? body.host.message.trim() : "";
    const emoji =
      typeof body?.host?.emoji === "string" ? body.host.emoji.trim() : "";
    const country =
      typeof body?.host?.country === "string" ? body.host.country.trim() : "";
    if (
      !name ||
      name.length > 40 ||
      !message ||
      message.length > 1000 ||
      emoji.length > 16 ||
      country.length > 40
    ) {
      return NextResponse.json(
        { ok: false, error: "invalid_host_message" },
        { status: 400, headers: HEADERS }
      );
    }
    try {
      const host = await saveHostGuestbookMessage({
        name,
        message,
        emoji: emoji || undefined,
        country: country || undefined,
      });
      return NextResponse.json({ ok: true, host }, { headers: HEADERS });
    } catch {
      return NextResponse.json(
        { ok: false, error: "database_error" },
        { status: 502, headers: HEADERS }
      );
    }
  }

  const id = typeof body?.id === "string" ? body.id.trim() : "";
  if (
    !id ||
    id.length > 100 ||
    (action !== "approve" &&
      action !== "reject" &&
      action !== "hide" &&
      action !== "show" &&
      action !== "delete")
  ) {
    return NextResponse.json(
      { ok: false, error: "invalid_request" },
      { status: 400, headers: HEADERS }
    );
  }

  try {
    if (action === "delete") {
      // Hard delete: the row is gone for good (UI confirms first).
      const deleted = await deleteGuestbook(id);
      if (!deleted) {
        return NextResponse.json(
          { ok: false, error: "not_found" },
          { status: 404, headers: HEADERS }
        );
      }
      return NextResponse.json(
        { ok: true, deleted: true, id },
        { headers: HEADERS }
      );
    }
    // "reject" on a pending entry rejects it; on an approved entry it
    // removes it from the public wall. "hide" takes an approved entry
    // off the wall but keeps it in the database; "show" (and
    // "approve") puts an entry back on the wall as approved.
    const record = await decideGuestbook(
      id,
      action === "approve" || action === "show"
        ? "approved"
        : action === "hide"
          ? "hidden"
          : "rejected"
    );
    if (!record) {
      return NextResponse.json(
        { ok: false, error: "not_found" },
        { status: 404, headers: HEADERS }
      );
    }
    return NextResponse.json({ ok: true, record }, { headers: HEADERS });
  } catch {
    return NextResponse.json(
      { ok: false, error: "database_error" },
      { status: 502, headers: HEADERS }
    );
  }
}
