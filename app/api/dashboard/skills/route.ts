import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import {
  DASHBOARD_COOKIE,
  verifyDashboardCookie,
} from "@/app/lib/dashboardAuth";
import {
  getCodingSkills,
  saveCodingSkills,
  skillsDbConfigured,
} from "@/app/lib/skillsDb";
import {
  DEFAULT_CODING_SKILLS,
  sanitizeCodingSkills,
} from "@/app/data/skillsGraph";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Coding-skills graph editor for the private dashboard.
 * Same signed-cookie auth as the other dashboard APIs; never cached.
 * GET returns saved skills (or defaults until first save).
 * POST { skills: [{language, percent}] } saves and revalidates the
 * homepage so the graph updates within seconds.
 */

const HEADERS = { "Cache-Control": "no-store" };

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
  if (!skillsDbConfigured()) {
    return NextResponse.json(
      { ok: true, configured: false, skills: DEFAULT_CODING_SKILLS },
      { headers: HEADERS }
    );
  }
  try {
    const skills = await getCodingSkills();
    return NextResponse.json(
      { ok: true, configured: true, skills: skills ?? DEFAULT_CODING_SKILLS },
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
  if (!skillsDbConfigured()) {
    return NextResponse.json(
      { ok: false, error: "not_configured" },
      { status: 503, headers: HEADERS }
    );
  }
  const body = (await req.json().catch(() => null)) as {
    skills?: unknown;
  } | null;
  const skills = sanitizeCodingSkills(body?.skills);
  if (!skills) {
    return NextResponse.json(
      { ok: false, error: "invalid_skills" },
      { status: 400, headers: HEADERS }
    );
  }
  try {
    const saved = await saveCodingSkills(skills);
    // Homepage uses ISR (revalidate 30s); purge it now so Aidrain
    // sees his edit on the next load instead of waiting.
    revalidatePath("/");
    return NextResponse.json({ ok: true, skills: saved }, { headers: HEADERS });
  } catch {
    return NextResponse.json(
      { ok: false, error: "database_error" },
      { status: 502, headers: HEADERS }
    );
  }
}
