"use client";

import { useState } from "react";
import { buildResumePdf } from "./resumePdf";
import { trackEvent } from "@/app/lib/track";

/**
 * Download / print actions under the resume sheet.
 * The PDF is generated in the browser (one A4 page, real text) so it
 * always matches the sheet above; Print uses the print stylesheet,
 * which outputs only the sheet.
 */
export default function ResumeActions() {
  const [state, setState] = useState<"idle" | "working" | "error">("idle");

  function downloadPdf() {
    try {
      setState("working");
      const pdf = buildResumePdf();
      const blob = new Blob([pdf.buffer as ArrayBuffer], {
        type: "application/pdf",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "aidrain-alcantara-resume.pdf";
      document.body.appendChild(link);
      link.click();
      link.remove();
      trackEvent("resume_download");
      window.setTimeout(() => URL.revokeObjectURL(url), 4000);
      setState("idle");
    } catch {
      setState("error");
    }
  }

  const base =
    "flex min-h-14 items-center justify-center gap-3 rounded-2xl px-6 py-3 text-base font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#93c5c8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#171218]";

  return (
    <div className="no-print mx-auto mt-8 w-full max-w-[820px]">
      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={downloadPdf}
          disabled={state === "working"}
          aria-label="Download resume as a one-page A4 PDF"
          className={`${base} flex-1 bg-[#93c5c8] text-[#171218] hover:bg-[#a9d3d6] disabled:cursor-wait disabled:opacity-70`}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            focusable="false"
            className="h-5 w-5 shrink-0"
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <path d="m7 10 5 5 5-5" />
            <path d="M12 15V3" />
          </svg>
          <span>
            {state === "working" ? "Preparing PDF…" : "Download resume (PDF)"}
            <span lang="zh-Hant" className="block text-sm font-medium opacity-75">
              {state === "working" ? "準備中…" : "下載履歷"}
            </span>
          </span>
        </button>

        <button
          type="button"
          onClick={() => window.print()}
          aria-label="Print the resume sheet"
          className={`${base} border border-white/15 bg-white/5 text-white hover:bg-white/10`}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.9}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            focusable="false"
            className="h-5 w-5 shrink-0"
          >
            <path d="M6 9V2h12v7" />
            <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
            <rect x="6" y="14" width="12" height="8" />
          </svg>
          <span>
            Print
            <span lang="zh-Hant" className="block text-sm font-medium text-white/65">
              列印
            </span>
          </span>
        </button>
      </div>

      {state === "error" ? (
        <p role="alert" className="mt-3 text-center text-sm text-white/75">
          The PDF could not be made on this device — please use Print and
          choose “Save as PDF” instead.
          <span lang="zh-Hant" className="block">
            此裝置無法產生 PDF，請改用列印並選擇「另存為 PDF」。
          </span>
        </p>
      ) : null}
    </div>
  );
}
