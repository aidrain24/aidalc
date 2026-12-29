"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

type CrispCommand = [string, string, ...unknown[]];

declare global {
  interface Window {
    $crisp?: CrispCommand[];
    CRISP_WEBSITE_ID?: string;
  }
}

const CRISP_SCRIPT_ID = "crisp-chat-script";

// Aidrain's Crisp workspace for aidra.in. This is a public website ID
// (it appears in the page source of every site using Crisp), not a
// secret. NEXT_PUBLIC_CRISP_WEBSITE_ID can override it per environment.
const DEFAULT_CRISP_WEBSITE_ID = "c73ded56-bf35-471f-99b3-556ba3767489";

/**
 * Crisp live chat, loaded lazily after mount.
 *
 * Uses Aidrain's Crisp workspace by default;
 * NEXT_PUBLIC_CRISP_WEBSITE_ID can override it per environment.
 * It never loads on /contactme or /myresume — those document pages
 * stay clean. If a visitor navigates there
 * from another page after Crisp has loaded, the bubble is hidden and
 * shown again when they leave.
 */
export default function CrispChat() {
  const pathname = usePathname();
  const websiteId =
    process.env.NEXT_PUBLIC_CRISP_WEBSITE_ID || DEFAULT_CRISP_WEBSITE_ID;

  useEffect(() => {
    if (!websiteId) return;

    const isContactMe =
      pathname === "/contactme" || pathname === "/myresume" || pathname === "/dashboard" || pathname === "/visited";
    const scriptLoaded = Boolean(document.getElementById(CRISP_SCRIPT_ID));

    if (isContactMe) {
      // Don't load Crisp here at all. If it already loaded on another
      // page, just hide the bubble while on those pages.
      if (scriptLoaded) window.$crisp?.push(["do", "chat:hide"]);
      return;
    }

    window.$crisp = window.$crisp || [];
    window.CRISP_WEBSITE_ID = websiteId;

    if (scriptLoaded) {
      window.$crisp.push(["do", "chat:show"]);
      return;
    }

    const script = document.createElement("script");
    script.id = CRISP_SCRIPT_ID;
    script.src = "https://client.crisp.chat/l.js";
    script.async = true;
    document.body.appendChild(script);
  }, [pathname, websiteId]);

  return null;
}
