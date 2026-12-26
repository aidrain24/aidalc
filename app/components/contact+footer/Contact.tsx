"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Icon } from "@iconify/react/dist/iconify.js";
import Link from "next/link";
import { useState } from "react";
import { useForm, type UseFormRegisterReturn } from "react-hook-form";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { syne } from "@/app/fonts";
import { useSectionInView } from "@/app/hooks/useSectionInView";
import { trackEvent } from "@/app/lib/track";

type ContactFormValues = {
  userName: string;
  userEmail: string;
  userMessage: string;
  // Honeypot: hidden from real visitors, bots tend to fill it.
  website: string;
};

const TOAST_OPTIONS = {
  position: "bottom-left",
  autoClose: 3000,
  hideProgressBar: false,
  closeOnClick: true,
  pauseOnHover: true,
  draggable: true,
  theme: "dark",
  className: "custom-toast font-kumbhSans",
} as const;

const inputClassName =
  "min-h-12 w-full rounded-2xl border border-white/15 bg-ink/60 px-4 py-3 text-base text-white placeholder:text-white/55 transition focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent/15";

function Field({
  id,
  label,
  error,
  registration,
  type = "text",
  autoComplete,
  rows,
}: {
  id: keyof ContactFormValues;
  label: string;
  error?: string;
  registration: UseFormRegisterReturn;
  type?: string;
  autoComplete?: string;
  rows?: number;
}) {
  const errorId = `${id}-error`;
  const shared = {
    id,
    autoComplete,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? errorId : undefined,
    className: inputClassName,
    ...registration,
  };

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-medium text-white/85">
        {label}
      </label>
      {rows ? (
        <textarea {...shared} rows={rows} />
      ) : (
        <input {...shared} type={type} />
      )}
      {error && (
        <span id={errorId} role="alert" className="text-sm text-red-300">
          {error}
        </span>
      )}
    </div>
  );
}

export default function Contact() {
  const ref = useSectionInView("contact", { threshold: 0.25 });
  const reduceMotion = useReducedMotion();
  const [formOpen, setFormOpen] = useState(false);
  const [sending, setSending] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>();

  async function onSubmit(values: ContactFormValues) {
    if (sending) return;
    setSending(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.userName.trim(),
          email: values.userEmail.trim(),
          message: values.userMessage.trim(),
          website: values.website,
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        emailSent?: boolean;
      } | null;
      if (!res.ok || !data?.ok) throw new Error("send_failed");
      trackEvent("contact_message_sent");
      toast.success(
        data.emailSent
          ? "Message sent — check your email for confirmation!"
          : "Message sent — thank you!",
        TOAST_OPTIONS,
      );
      reset();
      window.setTimeout(() => setFormOpen(false), 1200);
    } catch {
      toast.error(
        "Message not sent — please try again, or reach me through the contact links above.",
        TOAST_OPTIONS,
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <section
        ref={ref}
        id="contact"
        className="relative border-t border-white/5 py-20 sm:py-24 md:py-32"
      >
        <div className="glass-panel gradient-ring gradient-ring-animated contact-glow relative overflow-hidden rounded-[2rem] px-5 py-10 sm:px-10 sm:py-12 md:px-14 md:py-16">
          <div aria-hidden="true" className="aurora-blob pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgb(147_197_200/0.2),transparent_65%)]" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 -left-20 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgb(227_211_190/0.14),transparent_65%)]" />
          <div className="relative">
          <div className="mb-4 flex items-center gap-3 sm:gap-4">
            <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-accent/35 bg-accent/10 text-[12px] font-bold tracking-widest text-accent">05</span>
            <p className="shrink-0 text-[13px] font-semibold uppercase tracking-[0.24em] text-accent sm:text-sm">
              Contact
            </p>
            <span aria-hidden="true" className="h-px min-w-8 flex-1 bg-gradient-to-r from-accent/50 via-white/15 to-transparent" />
          </div>
          <h2
            className={`${syne.className} max-w-2xl break-words text-[2.1rem] font-bold leading-[1.05] tracking-tight sm:text-5xl md:text-6xl`}
          >
            Say hello
          </h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
            Thanks for stopping by. Send a message below, or reach me
            through{" "}
            <Link
              href="/contactme"
              className="font-medium text-accent underline decoration-accent/40 underline-offset-4 transition hover:decoration-accent"
            >
              my contact links
            </Link>
            , or sign my{" "}
            <Link
              href="/guestbook"
              className="font-medium text-accent underline decoration-accent/40 underline-offset-4 transition hover:decoration-accent"
            >
              guestbook 📖
            </Link>
            .
          </p>

          <button
            type="button"
            aria-expanded={formOpen}
            aria-controls="contact-form"
            onClick={() => setFormOpen((open) => !open)}
            className="btn-primary mt-9 flex min-h-12 w-full items-center justify-center rounded-full px-7 py-3.5 font-semibold transition hover:brightness-110 min-[480px]:inline-flex min-[480px]:w-auto"
          >
            {formOpen ? "Close form" : "Send a message"}
          </button>

          <AnimatePresence initial={false}>
            {formOpen && (
              <motion.div
                id="contact-form"
                initial={reduceMotion ? false : { opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={reduceMotion ? undefined : { opacity: 0, height: 0 }}
                transition={{ duration: 0.4, ease: [0.22, 0.61, 0.36, 1] }}
                className="overflow-hidden"
              >
                <form
                  onSubmit={handleSubmit(onSubmit)}
                  noValidate
                  className="mt-8 flex max-w-2xl flex-col gap-5 border-t border-white/10 pt-8 sm:mt-10 sm:pt-10"
                >
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field
                      id="userName"
                      label="Name"
                      autoComplete="name"
                      error={errors.userName?.message}
                      registration={register("userName", {
                        required: "I need to know your name",
                        minLength: {
                          value: 2,
                          message: "Please enter your name.",
                        },
                        maxLength: {
                          value: 80,
                          message: "That name is a bit long.",
                        },
                        pattern: {
                          value: /^[\p{L}][\p{L}\s.'-]*$/u,
                          message: "Please enter a valid name.",
                        },
                      })}
                    />
                    <Field
                      id="userEmail"
                      label="Email"
                      type="email"
                      autoComplete="email"
                      error={errors.userEmail?.message}
                      registration={register("userEmail", {
                        required: "Enter a correct email address",
                        pattern: {
                          value: /\S+@\S+\.\S+/,
                          message: "Please provide a valid email address",
                        },
                      })}
                    />
                  </div>
                  <Field
                    id="userMessage"
                    label="Message"
                    rows={5}
                    error={errors.userMessage?.message}
                    registration={register("userMessage", {
                      required: "I'll appreciate what you have to say.",
                      minLength: {
                        value: 5,
                        message: "Please write a little more.",
                      },
                      maxLength: {
                        value: 2000,
                        message: "Please keep it under 2000 characters.",
                      },
                    })}
                  />
                  <div aria-hidden="true" className="hidden">
                    <label htmlFor="website">Website</label>
                    <input
                      id="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      {...register("website")}
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={sending}
                    className="btn-primary flex min-h-12 w-full items-center justify-center gap-2 rounded-full px-7 py-3.5 font-semibold transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60 min-[480px]:w-fit"
                  >
                    {sending ? "Sending…" : "Send message"}
                    <Icon icon="lucide:send" aria-hidden="true" />
                  </button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
          </div>
        </div>
      </section>
      <ToastContainer />
    </>
  );
}
