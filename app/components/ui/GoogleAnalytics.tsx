"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

/**
 * Google Analytics 4. Loads only when NEXT_PUBLIC_GA_MEASUREMENT_ID
 * (public "G-..." ID) is set; otherwise renders nothing.
 */
export default function GoogleAnalytics() {
  // Aidrain's GA4 measurement ID for aidra.in (public ID, appears in page
  // source on every GA site). Env var can override per environment.
  const measurementId =
    process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "G-YTV5YD5BRK";
  const pathname = usePathname();
  const firstRender = useRef(true);

  useEffect(() => {
    if (!measurementId || !pathname || pathname === "/dashboard") return;
    if (firstRender.current) {
      // Initial page_view is sent by the gtag config below.
      firstRender.current = false;
      return;
    }
    window.gtag?.("event", "page_view", { page_path: pathname });
  }, [measurementId, pathname]);

  if (!measurementId || !/^G-[A-Z0-9]+$/i.test(measurementId)) return null;
  // Never track the private dashboard itself.
  if (pathname === "/dashboard") return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`}
        strategy="afterInteractive"
      />
      <Script id="ga4-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          window.gtag = gtag;
          gtag('js', new Date());
          gtag('config', '${measurementId}', { anonymize_ip: true });
        `}
      </Script>
    </>
  );
}
