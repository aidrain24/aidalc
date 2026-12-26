"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const SESSION_KEY = "aidra-visit-notified";
const SESSION_MS = 5 * 60 * 1000;

function deviceClass(): string {
  const w = window.innerWidth;
  const touch = navigator.maxTouchPoints > 0;
  if (w < 768) return touch ? "Phone" : "Small screen";
  if (w < 1100) return touch ? "Tablet" : "Laptop / small desktop";
  return "Desktop";
}

/**
 * Sends one privacy-light beacon per 5-minute session so the server can
 * post a Telegram visitor alert. No fingerprinting; referrer hostname only.
 * The server decides whether Telegram is configured — this is a no-op
 * visually either way.
 */
export default function VisitNotifier() {
  const pathname = usePathname();

  useEffect(() => {
    // Aidrain checking his own dashboard is not a "visitor".
    if (!pathname || pathname === "/dashboard") return;
    try {
      const last = Number(sessionStorage.getItem(SESSION_KEY) || 0);
      if (Date.now() - last < SESSION_MS) return;
      sessionStorage.setItem(SESSION_KEY, String(Date.now()));
    } catch {
      // sessionStorage unavailable (private mode) — still send once.
    }

    let referrerHost = "";
    try {
      if (document.referrer)
        referrerHost = new URL(document.referrer).hostname;
    } catch {
      referrerHost = "";
    }
    if (referrerHost === window.location.hostname) referrerHost = "";

    const payload = JSON.stringify({
      pathname,
      referrerHost,
      device: deviceClass(),
      language: navigator.language || "",
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "",
    });

    // sendBeacon survives page unload; fetch keepalive as fallback.
    if (navigator.sendBeacon) {
      navigator.sendBeacon(
        "/api/visit",
        new Blob([payload], { type: "application/json" })
      );
    } else {
      fetch("/api/visit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
        keepalive: true,
      }).catch(() => {});
    }
    // Only the first page of the session notifies; pathname changes after
    // that are covered by the session flag.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}
