"use client";

import type { ReactNode } from "react";
import { trackEvent } from "@/app/lib/track";

/**
 * Plain anchor that also fires a GA4 event on click. Used for the
 * /contactme contact buttons so the dashboard can show which contact
 * methods people tap. Navigation behavior is unchanged.
 */
export default function TrackedExternalLink({
  href,
  eventName,
  eventParams,
  ariaLabel,
  className,
  children,
}: {
  href: string;
  eventName: string;
  eventParams?: Record<string, string | number>;
  ariaLabel: string;
  className?: string;
  children: ReactNode;
}) {
  const isMailto = href.startsWith("mailto:");
  return (
    <a
      href={href}
      {...(isMailto ? {} : { target: "_blank", rel: "noopener noreferrer" })}
      aria-label={ariaLabel}
      className={className}
      onClick={() => trackEvent(eventName, eventParams)}
    >
      {children}
    </a>
  );
}
