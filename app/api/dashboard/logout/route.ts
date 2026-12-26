import { NextResponse } from "next/server";
import {
  DASHBOARD_COOKIE,
  dashboardCookieOptions,
} from "@/app/lib/dashboardAuth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(DASHBOARD_COOKIE, "", dashboardCookieOptions(0));
  return res;
}
