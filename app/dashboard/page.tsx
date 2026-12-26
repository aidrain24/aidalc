import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { syne } from "@/app/fonts";
import {
  DASHBOARD_COOKIE,
  dashboardPasswordConfigured,
  verifyDashboardCookie,
} from "@/app/lib/dashboardAuth";
import DashboardClient, { DashboardLogin } from "./DashboardClient";

/**
 * Private portfolio dashboard: visitors, QR contact activity,
 * downloads, site health, and quick links. Password-protected via
 * DASHBOARD_PASSWORD; never indexed, never linked from the site.
 */
export const metadata: Metadata = {
  title: "Dashboard — aidra.in",
  description: "Private dashboard for aidra.in.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main
      id="main-content"
      className="home-shell pb-[calc(3rem+env(safe-area-inset-bottom))] pt-10 sm:pt-14"
    >
      <div
        aria-hidden="true"
        className="aurora-blob pointer-events-none absolute -top-24 right-0 h-64 w-64 rounded-full bg-accent/10 blur-3xl"
      />
      <header className="relative mb-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-accent">
          aidra.in · Private
        </p>
        <h1
          className={`${syne.className} text-gradient mt-2 text-[clamp(2rem,7vw,3.2rem)] font-bold leading-tight`}
        >
          Dashboard
        </h1>
        <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-white/70">
          Visitors, QR contact activity, downloads, and site health for
          Aidrain Alcantara <span lang="zh-Hant">坎塔拉</span> — for your eyes
          only.
        </p>
      </header>
      <div className="relative">{children}</div>
      <p className="relative mt-10 text-center text-sm text-white/50">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center px-2 underline decoration-white/30 underline-offset-4 transition hover:text-white hover:decoration-accent motion-reduce:transition-none"
        >
          Back to aidra.in
        </Link>
      </p>
    </main>
  );
}

export default function DashboardPage() {
  if (!dashboardPasswordConfigured()) {
    return (
      <Shell>
        <section className="glass-panel gradient-ring mx-auto w-full max-w-xl rounded-3xl p-6 sm:p-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-sand">
            Locked · setup needed
          </p>
          <h2 className="mt-1 text-xl font-semibold text-white">
            Set your dashboard password first
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-white/75">
            This dashboard never opens without a password. To unlock it:
          </p>
          <ol className="mt-4 flex list-decimal flex-col gap-2.5 pl-5 text-sm leading-relaxed text-white/80">
            <li>
              Vercel → aidalc → Settings → Environment Variables → Add{" "}
              <code className="text-accent">DASHBOARD_PASSWORD</code> (type:
              Secret, all environments) with a long password only you know.
            </li>
            <li>Redeploy the site.</li>
            <li>Come back here and sign in with that password.</li>
          </ol>
          <p className="mt-4 text-xs text-white/50">
            Never paste the password in chat — it lives only in Vercel.
          </p>
        </section>
      </Shell>
    );
  }

  const signedIn = verifyDashboardCookie(
    cookies().get(DASHBOARD_COOKIE)?.value
  );

  return <Shell>{signedIn ? <DashboardClient /> : <DashboardLogin />}</Shell>;
}
