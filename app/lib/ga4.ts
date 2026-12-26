import { createSign } from "crypto";
import type { MonthlyStats } from "./analytics";

/**
 * Minimal GA4 Data API client with hand-rolled service-account auth
 * (RS256 JWT -> OAuth2 access token -> runReport). No dependencies.
 * Credentials come only from the GA4_SERVICE_ACCOUNT_JSON env var.
 */

type ServiceAccount = {
  client_email: string;
  private_key: string;
};

function base64url(input: Buffer | string): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

export function parseServiceAccount(): ServiceAccount | null {
  const raw = process.env.GA4_SERVICE_ACCOUNT_JSON;
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<ServiceAccount>;
    if (!parsed.client_email || !parsed.private_key) return null;
    return {
      client_email: parsed.client_email,
      // Vercel env values often store the key with literal \n sequences.
      private_key: parsed.private_key.replace(/\\n/g, "\n"),
    };
  } catch {
    return null;
  }
}

export function buildServiceAccountJwt(
  account: ServiceAccount,
  nowSeconds: number
): string {
  const header = base64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claims = base64url(
    JSON.stringify({
      iss: account.client_email,
      scope: "https://www.googleapis.com/auth/analytics.readonly",
      aud: "https://oauth2.googleapis.com/token",
      iat: nowSeconds,
      exp: nowSeconds + 3600,
    })
  );
  const unsigned = `${header}.${claims}`;
  const signer = createSign("RSA-SHA256");
  signer.update(unsigned);
  const signature = base64url(signer.sign(account.private_key));
  return `${unsigned}.${signature}`;
}

async function getAccessToken(account: ServiceAccount): Promise<string> {
  const jwt = buildServiceAccountJwt(
    account,
    Math.floor(Date.now() / 1000)
  );
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: jwt,
    }),
  });
  if (!res.ok) throw new Error(`OAuth token request failed: ${res.status}`);
  const data = (await res.json()) as { access_token?: string };
  if (!data.access_token) throw new Error("OAuth response missing token");
  return data.access_token;
}

type ReportRow = {
  dimensionValues?: Array<{ value?: string }>;
  metricValues?: Array<{ value?: string }>;
};

async function runReport(
  token: string,
  propertyId: string,
  body: Record<string, unknown>
): Promise<ReportRow[]> {
  const res = await fetch(
    `https://analyticsdata.googleapis.com/v1beta/properties/${propertyId}:runReport`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    }
  );
  if (!res.ok) throw new Error(`GA4 runReport failed: ${res.status}`);
  const data = (await res.json()) as { rows?: ReportRow[] };
  return data.rows ?? [];
}

function metric(row: ReportRow | undefined, index: number): number {
  return Number(row?.metricValues?.[index]?.value || 0);
}

export async function fetchMonthlyStats(
  propertyId: string,
  startDate: string,
  endDate: string,
  label: string
): Promise<MonthlyStats> {
  const account = parseServiceAccount();
  if (!account) throw new Error("GA4_SERVICE_ACCOUNT_JSON not configured");
  const token = await getAccessToken(account);
  const dateRanges = [{ startDate, endDate }];

  const [totals, pages, countries, devices] = await Promise.all([
    runReport(token, propertyId, {
      dateRanges,
      metrics: [
        { name: "totalUsers" },
        { name: "sessions" },
        { name: "screenPageViews" },
      ],
    }),
    runReport(token, propertyId, {
      dateRanges,
      dimensions: [{ name: "pagePath" }],
      metrics: [{ name: "screenPageViews" }],
      orderBys: [{ metric: { metricName: "screenPageViews" }, desc: true }],
      limit: 5,
    }),
    runReport(token, propertyId, {
      dateRanges,
      dimensions: [{ name: "country" }],
      metrics: [{ name: "totalUsers" }],
      orderBys: [{ metric: { metricName: "totalUsers" }, desc: true }],
      limit: 5,
    }),
    runReport(token, propertyId, {
      dateRanges,
      dimensions: [{ name: "deviceCategory" }],
      metrics: [{ name: "totalUsers" }],
      orderBys: [{ metric: { metricName: "totalUsers" }, desc: true }],
      limit: 3,
    }),
  ]);

  return {
    label,
    users: metric(totals[0], 0),
    sessions: metric(totals[0], 1),
    pageViews: metric(totals[0], 2),
    topPages: pages.map((r) => ({
      page: r.dimensionValues?.[0]?.value || "(unknown)",
      views: metric(r, 0),
    })),
    topCountries: countries.map((r) => ({
      country: r.dimensionValues?.[0]?.value || "(unknown)",
      users: metric(r, 0),
    })),
    devices: devices.map((r) => ({
      device: r.dimensionValues?.[0]?.value || "(unknown)",
      users: metric(r, 0),
    })),
  };
}

/* ------------------------------------------------------------------ */
/* Dashboard stats                                                     */
/* ------------------------------------------------------------------ */

export type RangeTotals = {
  users: number;
  sessions: number;
  pageViews: number;
};

export type DashboardStats = {
  ranges: { today: RangeTotals; last7Days: RangeTotals; last30Days: RangeTotals };
  topPages: Array<{ page: string; views: number }>;
  topCountries: Array<{ country: string; users: number }>;
  devices: Array<{ device: string; users: number }>;
  /** 30-day views of the QR contact page and the resume page. */
  contactPageViews: number;
  resumePageViews: number;
  /** 30-day counts for the custom events fired by app/lib/track.ts. */
  events: Record<string, number>;
  /**
   * contact_tap breakdown by method, when GA4 has a registered
   * custom dimension for the `method` event parameter; null until
   * then (the total is still in `events.contact_tap`).
   */
  contactTapMethods: Array<{ method: string; taps: number }> | null;
};

export const DASHBOARD_EVENTS = [
  "contact_tap",
  "calling_card_download",
  "vcard_save",
  "resume_download",
] as const;

function totalsFrom(row: ReportRow | undefined): RangeTotals {
  return {
    users: metric(row, 0),
    sessions: metric(row, 1),
    pageViews: metric(row, 2),
  };
}

const TOTAL_METRICS = [
  { name: "totalUsers" },
  { name: "sessions" },
  { name: "screenPageViews" },
];

/**
 * Stats for the private /dashboard page. Ranges include today:
 * today, last 7 days (6daysAgo..today), last 30 days (29daysAgo..today).
 * Throws when the service account is not configured or GA4 errors;
 * the API route turns that into a friendly UI state.
 */
export async function fetchDashboardStats(
  propertyId: string
): Promise<DashboardStats> {
  const account = parseServiceAccount();
  if (!account) throw new Error("GA4_SERVICE_ACCOUNT_JSON not configured");
  const token = await getAccessToken(account);
  const last30 = [{ startDate: "29daysAgo", endDate: "today" }];

  const [
    today,
    last7,
    last30Totals,
    pages,
    countries,
    devices,
    specialPages,
    events,
  ] = await Promise.all([
    runReport(token, propertyId, {
      dateRanges: [{ startDate: "today", endDate: "today" }],
      metrics: TOTAL_METRICS,
    }),
    runReport(token, propertyId, {
      dateRanges: [{ startDate: "6daysAgo", endDate: "today" }],
      metrics: TOTAL_METRICS,
    }),
    runReport(token, propertyId, {
      dateRanges: last30,
      metrics: TOTAL_METRICS,
    }),
    runReport(token, propertyId, {
      dateRanges: last30,
      dimensions: [{ name: "pagePath" }],
      metrics: [{ name: "screenPageViews" }],
      orderBys: [{ metric: { metricName: "screenPageViews" }, desc: true }],
      limit: 8,
    }),
    runReport(token, propertyId, {
      dateRanges: last30,
      dimensions: [{ name: "country" }],
      metrics: [{ name: "totalUsers" }],
      orderBys: [{ metric: { metricName: "totalUsers" }, desc: true }],
      limit: 6,
    }),
    runReport(token, propertyId, {
      dateRanges: last30,
      dimensions: [{ name: "deviceCategory" }],
      metrics: [{ name: "totalUsers" }],
      orderBys: [{ metric: { metricName: "totalUsers" }, desc: true }],
      limit: 4,
    }),
    runReport(token, propertyId, {
      dateRanges: last30,
      dimensions: [{ name: "pagePath" }],
      metrics: [{ name: "screenPageViews" }],
      dimensionFilter: {
        filter: {
          fieldName: "pagePath",
          inListFilter: { values: ["/contactme", "/myresume"] },
        },
      },
    }),
    runReport(token, propertyId, {
      dateRanges: last30,
      dimensions: [{ name: "eventName" }],
      metrics: [{ name: "eventCount" }],
      dimensionFilter: {
        filter: {
          fieldName: "eventName",
          inListFilter: { values: [...DASHBOARD_EVENTS] },
        },
      },
    }),
  ]);

  // Optional: per-method contact taps. Needs a GA4 custom dimension
  // registered for the `method` event parameter; until then the Data
  // API rejects the dimension, so failures degrade to null quietly.
  let contactTapMethods: DashboardStats["contactTapMethods"] = null;
  try {
    const rows = await runReport(token, propertyId, {
      dateRanges: last30,
      dimensions: [{ name: "customEvent:method" }],
      metrics: [{ name: "eventCount" }],
      dimensionFilter: {
        filter: {
          fieldName: "eventName",
          stringFilter: { matchType: "EXACT", value: "contact_tap" },
        },
      },
      orderBys: [{ metric: { metricName: "eventCount" }, desc: true }],
      limit: 8,
    });
    contactTapMethods = rows
      .map((r) => ({
        method: r.dimensionValues?.[0]?.value || "(not set)",
        taps: metric(r, 0),
      }))
      .filter((r) => r.method !== "(not set)" || r.taps > 0);
  } catch {
    contactTapMethods = null;
  }

  const pageViewsFor = (path: string) =>
    metric(
      specialPages.find((r) => r.dimensionValues?.[0]?.value === path),
      0
    );
  const eventCounts: Record<string, number> = Object.fromEntries(
    DASHBOARD_EVENTS.map((name) => [name, 0])
  );
  for (const row of events) {
    const name = row.dimensionValues?.[0]?.value;
    if (name && name in eventCounts) eventCounts[name] = metric(row, 0);
  }

  return {
    ranges: {
      today: totalsFrom(today[0]),
      last7Days: totalsFrom(last7[0]),
      last30Days: totalsFrom(last30Totals[0]),
    },
    topPages: pages.map((r) => ({
      page: r.dimensionValues?.[0]?.value || "(unknown)",
      views: metric(r, 0),
    })),
    topCountries: countries.map((r) => ({
      country: r.dimensionValues?.[0]?.value || "(unknown)",
      users: metric(r, 0),
    })),
    devices: devices.map((r) => ({
      device: r.dimensionValues?.[0]?.value || "(unknown)",
      users: metric(r, 0),
    })),
    contactPageViews: pageViewsFor("/contactme"),
    resumePageViews: pageViewsFor("/myresume"),
    events: eventCounts,
    contactTapMethods,
  };
}
