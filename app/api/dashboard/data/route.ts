import { NextRequest, NextResponse } from "next/server";
import {
  DASHBOARD_COOKIE,
  verifyDashboardCookie,
} from "@/app/lib/dashboardAuth";
import { fetchDashboardStats, parseServiceAccount } from "@/app/lib/ga4";
import { telegramConfigured } from "@/app/lib/telegram";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

// GA4 numeric property ID for aidra.in (not a secret; env can override).
const DEFAULT_PROPERTY_ID = "571450010";

function health() {
  const commit = process.env.VERCEL_GIT_COMMIT_SHA || "";
  return {
    telegramConfigured: telegramConfigured(),
    gaTrackingConfigured: true, // measurement ID default in code / env override
    gaDataConfigured: Boolean(parseServiceAccount()),
    cronConfigured: Boolean(process.env.CRON_SECRET),
    environment: process.env.VERCEL_ENV || process.env.NODE_ENV || "local",
    branch: process.env.VERCEL_GIT_COMMIT_REF || null,
    commit: commit ? commit.slice(0, 7) : null,
    region: process.env.VERCEL_REGION || null,
    serverTimeTaipei: new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Taipei",
      dateStyle: "medium",
      timeStyle: "medium",
    }).format(new Date()),
  };
}

function monthlyReportStatus() {
  const ready =
    telegramConfigured() &&
    Boolean(parseServiceAccount()) &&
    Boolean(process.env.CRON_SECRET);
  // Cron: 1st of the month, 01:00 UTC = 09:00 Asia/Taipei (vercel.json).
  const now = new Date();
  const next = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1, 1, 0, 0)
  );
  return {
    ready,
    schedule: "1st of each month, 9:00 AM Taipei",
    nextRunTaipei: new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Taipei",
      dateStyle: "medium",
      timeStyle: "short",
    }).format(next),
  };
}

const GA_SETUP_STEPS = [
  "Google Cloud Console: create a service account and enable the Google Analytics Data API.",
  "Download its JSON key.",
  "GA4 → Admin → Property Access Management: add the service account email as Viewer.",
  "Vercel → aidalc → Settings → Environment Variables: add GA4_SERVICE_ACCOUNT_JSON with the whole JSON key (all environments), then redeploy.",
];

export async function GET(req: NextRequest) {
  if (!verifyDashboardCookie(req.cookies.get(DASHBOARD_COOKIE)?.value)) {
    return NextResponse.json(
      { ok: false, error: "unauthorized" },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const base = {
    ok: true,
    health: health(),
    monthlyReport: monthlyReportStatus(),
  };
  const headers = { "Cache-Control": "no-store" };

  if (!parseServiceAccount()) {
    return NextResponse.json(
      { ...base, configured: false, setupSteps: GA_SETUP_STEPS, stats: null },
      { headers }
    );
  }

  try {
    const propertyId = process.env.GA4_PROPERTY_ID || DEFAULT_PROPERTY_ID;
    const stats = await fetchDashboardStats(propertyId);
    return NextResponse.json(
      { ...base, configured: true, setupSteps: [], stats },
      { headers }
    );
  } catch (error) {
    // Friendly error state in the UI; never crash the dashboard.
    return NextResponse.json(
      {
        ...base,
        configured: true,
        setupSteps: [],
        stats: null,
        statsError:
          error instanceof Error
            ? error.message.slice(0, 200)
            : "GA4 request failed",
      },
      { headers }
    );
  }
}
