import { NextRequest, NextResponse } from "next/server";
import { formatMonthlyReport } from "@/app/lib/analytics";
import { fetchMonthlyStats, parseServiceAccount } from "@/app/lib/ga4";
import { sendTelegramMessage, telegramConfigured } from "@/app/lib/telegram";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

// GA4 numeric property ID for aidra.in (not a secret; env can override).
const DEFAULT_PROPERTY_ID = "571450010";

function monthRange(offset: number): {
  startDate: string;
  endDate: string;
  label: string;
} {
  const now = new Date();
  // Report on full calendar months in Asia/Taipei terms; using UTC month
  // boundaries is close enough for a summary and matches GA4 defaults.
  const first = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + offset, 1)
  );
  const last = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + offset + 1, 0)
  );
  const fmt = (d: Date) => d.toISOString().slice(0, 10);
  const label = first.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  return { startDate: fmt(first), endDate: fmt(last), label };
}

export async function GET(req: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  const auth = req.headers.get("authorization") || "";
  if (!cronSecret || auth !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  if (!telegramConfigured() || !parseServiceAccount()) {
    return NextResponse.json({
      ok: false,
      status: "not_configured",
      needs: [
        ...(!telegramConfigured()
          ? ["TELEGRAM_BOT_TOKEN", "TELEGRAM_CHAT_ID"]
          : []),
        ...(!parseServiceAccount() ? ["GA4_SERVICE_ACCOUNT_JSON"] : []),
      ],
    });
  }

  try {
    const propertyId = process.env.GA4_PROPERTY_ID || DEFAULT_PROPERTY_ID;
    const lastMonth = monthRange(-1);
    const monthBefore = monthRange(-2);
    const [current, previous] = await Promise.all([
      fetchMonthlyStats(
        propertyId,
        lastMonth.startDate,
        lastMonth.endDate,
        lastMonth.label
      ),
      fetchMonthlyStats(
        propertyId,
        monthBefore.startDate,
        monthBefore.endDate,
        monthBefore.label
      ),
    ]);
    const sent = await sendTelegramMessage(
      formatMonthlyReport(current, previous)
    );
    return NextResponse.json({ ok: sent, month: lastMonth.label });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "report failed",
      },
      { status: 500 }
    );
  }
}
