"use client";

import { useEffect, useState } from "react";
import { GUESTBOOK_EMOJIS } from "@/app/data/guestbook";
import { trackEvent } from "@/app/lib/track";

type PendingEntry = {
  name: string;
  message: string;
  emoji: string;
  date: string;
};

const STORAGE_KEY = "aidra-guestbook-pending";

const inputClassName =
  "min-h-12 w-full rounded-2xl border border-white/15 bg-ink/60 px-4 py-3 text-base text-white placeholder:text-white/50 transition focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent/15";

export default function GuestbookForm({
  approvedKeys = [],
}: {
  approvedKeys?: string[];
}) {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [emoji, setEmoji] = useState<string>(GUESTBOOK_EMOJIS[0]);
  const [website, setWebsite] = useState("");
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<"idle" | "sent" | "error">("idle");
  const [errorText, setErrorText] = useState("");
  const [pending, setPending] = useState<PendingEntry[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as PendingEntry[];
        // Approved messages already show on the wall; drop their
        // pending previews automatically.
        const approved = new Set(approvedKeys);
        const next = saved.filter(
          (entry) => !approved.has(`${entry.name}\u0000${entry.message}`)
        );
        setPending(next);
        if (next.length !== saved.length) {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        }
      }
    } catch {
      // localStorage unavailable; pending cards are a nicety only.
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function removePending(index: number) {
    const next = pending.filter((_, i) => i !== index);
    setPending(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage failures.
    }
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (sending) return;
    setSending(true);
    setStatus("idle");
    try {
      const res = await fetch("/api/guestbook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, message, emoji, website }),
      });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
      } | null;
      if (!res.ok || !data?.ok) {
        throw new Error(data?.error || "send_failed");
      }
      trackEvent("guestbook_submit");
      const entry: PendingEntry = {
        name: name.trim(),
        message: message.trim(),
        emoji,
        date: new Date().toISOString().slice(0, 10),
      };
      const next = [entry, ...pending].slice(0, 5);
      setPending(next);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage failures.
      }
      setName("");
      setMessage("");
      setStatus("sent");
    } catch (error) {
      const code = error instanceof Error ? error.message : "";
      setErrorText(
        code === "rate_limited"
          ? "You've sent a few messages already — please wait a few minutes and try again."
          : code === "invalid_name"
            ? "Please enter a name (2–40 characters)."
            : code === "invalid_message"
              ? "Please write a message (3–500 characters)."
              : "Message not sent — please try again in a moment."
      );
      setStatus("error");
    } finally {
      setSending(false);
    }
  }

  return (
    <div>
      <form
        onSubmit={onSubmit}
        className="glass-panel gradient-ring rounded-[2rem] px-5 py-6 sm:px-8"
      >
        <h2 className="text-xl font-bold text-white">Leave a message 📖</h2>
        <p className="mt-1 text-sm leading-relaxed text-white/70">
          Say hello! Messages are reviewed by Aidrain before they appear on
          the wall below.
        </p>

        <div className="mt-5 flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <label htmlFor="guestbook-name" className="text-sm font-medium text-white/85">
              Your name
            </label>
            <input
              id="guestbook-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={40}
              required
              autoComplete="name"
              placeholder="e.g. Maria from Manila"
              className={inputClassName}
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="guestbook-message" className="text-sm font-medium text-white/85">
              Message
            </label>
            <textarea
              id="guestbook-message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={500}
              required
              rows={4}
              placeholder="Hello from…"
              className={inputClassName}
            />
            <span className="text-right text-xs text-white/45">
              {message.length}/500
            </span>
          </div>

          <fieldset>
            <legend className="text-sm font-medium text-white/85">
              Pick an emoji
            </legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {GUESTBOOK_EMOJIS.map((option) => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={emoji === option}
                  aria-label={`Emoji ${option}`}
                  onClick={() => setEmoji(option)}
                  className={`flex h-11 w-11 items-center justify-center rounded-full border text-xl transition ${
                    emoji === option
                      ? "border-accent/60 bg-accent/15"
                      : "border-white/10 bg-white/[0.04] hover:border-white/25"
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </fieldset>

          {/* Honeypot: hidden from real visitors, bots fill it. */}
          <div aria-hidden="true" className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden">
            <label htmlFor="guestbook-website">Website</label>
            <input
              id="guestbook-website"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
            />
          </div>

          <button
            type="submit"
            disabled={sending}
            className="btn-primary flex min-h-12 w-full items-center justify-center rounded-full px-7 py-3.5 font-semibold transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60 sm:w-fit"
          >
            {sending ? "Sending…" : "Sign the guestbook"}
          </button>

          {status === "sent" && (
            <p role="status" className="rounded-2xl border border-accent/30 bg-accent/10 px-4 py-3 text-sm leading-relaxed text-white/90">
              Thanks! Your message was sent for approval and will appear
              after Aidrain reviews it. 💌
            </p>
          )}
          {status === "error" && (
            <p role="alert" className="rounded-2xl border border-red-300/30 bg-red-400/10 px-4 py-3 text-sm leading-relaxed text-red-100">
              {errorText}
            </p>
          )}
        </div>
      </form>

      {pending.length > 0 && (
        <div className="mt-5 flex flex-col gap-3">
          {pending.map((entry, index) => (
            <article
              key={`${entry.date}-${index}`}
              className="rounded-3xl border border-dashed border-sand/40 bg-sand/[0.06] px-5 py-4"
            >
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span aria-hidden="true">{entry.emoji}</span>
                <span className="font-semibold text-white">{entry.name}</span>
                <span className="rounded-full border border-sand/40 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-sand">
                  Pending approval
                </span>
                <span className="text-xs text-white/50">{entry.date}</span>
                <button
                  type="button"
                  onClick={() => removePending(index)}
                  aria-label={`Remove pending preview from ${entry.name}`}
                  className="ml-auto flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-lg text-white/70 transition hover:border-accent/50 hover:text-accent"
                >
                  ×
                </button>
              </div>
              <p className="mt-2 whitespace-pre-wrap break-words text-[15px] leading-relaxed text-white/85">
                {entry.message}
              </p>
              <p className="mt-2 text-xs text-white/45">
                Only you can see this preview on this device. Tap × to
                remove it — the real message is managed in the dashboard.
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
