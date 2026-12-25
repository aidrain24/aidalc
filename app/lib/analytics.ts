/**
 * Pure helpers for visitor notifications and the monthly report.
 * No secrets, no storage — safe to unit-check in Node.
 */

const BOT_PATTERN =
  /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|whatsapp|telegram|discord|slack|twitter|linkedin|pinterest|headless|phantom|lighthouse|pagespeed|gtmetrix|pingdom|uptimerobot|monitor|curl|wget|python-requests|axios|node-fetch|go-http|java\/|libwww|scrapy|semrush|ahrefs|mj12|dotbot|petalbot|bytespider|gptbot|claudebot|ccbot|applebot|yandex|baidu|sogou|duckduck/i;

export function isBotUserAgent(userAgent: string | null | undefined): boolean {
  if (!userAgent) return true;
  return BOT_PATTERN.test(userAgent);
}

export function escapeTelegramHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export function pageName(pathname: string): string {
  if (pathname === "/" || pathname === "") return "Homepage";
  if (pathname.startsWith("/contactme")) return "Contact page (/contactme)";
  if (pathname.startsWith("/myresume")) return "Resume (/myresume)";
  return pathname.slice(0, 80);
}

export type VisitInfo = {
  pathname: string;
  country?: string;
  city?: string;
  device?: string;
  referrerHost?: string;
  language?: string;
  timezone?: string;
  now?: Date;
};

export function formatVisitMessage(info: VisitInfo): string {
  const time = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Taipei",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(info.now ?? new Date());
  const place = [info.city, info.country].filter(Boolean).join(", ");
  const lines = [
    "👀 <b>New visitor on aidra.in</b>",
    `📄 Page: ${escapeTelegramHtml(pageName(info.pathname))}`,
  ];
  if (place) lines.push(`📍 Approx. location: ${escapeTelegramHtml(place)}`);
  if (info.device) lines.push(`📱 Device: ${escapeTelegramHtml(info.device)}`);
  if (info.referrerHost)
    lines.push(`↩️ From: ${escapeTelegramHtml(info.referrerHost)}`);
  if (info.language)
    lines.push(`🌐 Language: ${escapeTelegramHtml(info.language)}`);
  lines.push(`🕐 ${escapeTelegramHtml(time)} (Taipei)`);
  return lines.join("\n");
}

export function growthPercent(current: number, previous: number): string {
  if (previous === 0) return current === 0 ? "0%" : "new";
  const pct = ((current - previous) / previous) * 100;
  const sign = pct > 0 ? "+" : "";
  return `${sign}${pct.toFixed(1)}%`;
}

export type MonthlyStats = {
  label: string;
  users: number;
  sessions: number;
  pageViews: number;
  topPages: Array<{ page: string; views: number }>;
  topCountries: Array<{ country: string; users: number }>;
  devices: Array<{ device: string; users: number }>;
};

export function formatMonthlyReport(
  current: MonthlyStats,
  previous: MonthlyStats
): string {
  const lines = [
    `📊 <b>aidra.in monthly report — ${escapeTelegramHtml(current.label)}</b>`,
    "",
    `👥 Visitors: <b>${current.users}</b> (${growthPercent(current.users, previous.users)} vs ${escapeTelegramHtml(previous.label)})`,
    `🔁 Sessions: <b>${current.sessions}</b> (${growthPercent(current.sessions, previous.sessions)})`,
    `📄 Page views: <b>${current.pageViews}</b> (${growthPercent(current.pageViews, previous.pageViews)})`,
  ];
  if (current.topPages.length) {
    lines.push("", "<b>Top pages</b>");
    for (const p of current.topPages)
      lines.push(`• ${escapeTelegramHtml(p.page)} — ${p.views}`);
  }
  if (current.topCountries.length) {
    lines.push("", "<b>Top countries</b>");
    for (const c of current.topCountries)
      lines.push(`• ${escapeTelegramHtml(c.country)} — ${c.users}`);
  }
  if (current.devices.length) {
    lines.push("", "<b>Devices</b>");
    for (const d of current.devices)
      lines.push(`• ${escapeTelegramHtml(d.device)} — ${d.users}`);
  }
  lines.push("", "Full details in Google Analytics.");
  return lines.join("\n");
}
