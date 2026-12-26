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
