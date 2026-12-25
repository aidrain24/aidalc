"use client";

import emailjs from "@emailjs/browser";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Icon } from "@iconify/react/dist/iconify.js";
import Link from "next/link";
import { useRef, useState } from "react";
import { useForm, type UseFormRegisterReturn } from "react-hook-form";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { syne } from "@/app/fonts";
import { useSectionInView } from "@/app/hooks/useSectionInView";

type ContactFormValues = {
  userName: string;
  userEmail: string;
  userMessage: string;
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
  "min-h-12 w-full rounded-xl border border-white/15 bg-ink/60 px-4 py-3 text-base text-white placeholder:text-white/40 transition focus:border-accent focus:outline-none";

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
  const formRef = useRef<HTMLFormElement>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>();

  async function onSubmit() {
    if (!formRef.current || sending) return;
    setSending(true);
    try {
      await emailjs.sendForm(
        `${process.env.NEXT_PUBLIC_SERVICE_ID}`,
        `${process.env.NEXT_PUBLIC_TEMPLATE_ID}`,
        formRef.current,
        { publicKey: `${process.env.NEXT_PUBLIC_PUBLIC_KEY}` },
      );
      toast.success("Message sent", TOAST_OPTIONS);
      reset();
      window.setTimeout(() => setFormOpen(false), 1200);
    } catch {
      toast.error("Message not sent, check your network", TOAST_OPTIONS);
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <section
        ref={ref}
        id="contact"
        className="border-t border-white/5 py-16 sm:py-20 md:py-28"
      >
        <div className="rounded-[1.75rem] border border-white/10 bg-surface px-5 py-8 shadow-soft sm:rounded-[2rem] sm:px-10 sm:py-10 md:px-14 md:py-14">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.22em] text-accent">
            Contact
          </p>
          <h2
            className={`${syne.className} max-w-2xl break-words text-[1.9rem] font-bold leading-tight sm:text-4xl md:text-5xl`}
          >
            Say hello
          </h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
            Thanks for stopping by. I&apos;m based in Taiwan — if
            you&apos;d like to get in touch, send a message below and
            I&apos;ll get back to you when I can. Prefer chat apps?{" "}
            <Link
              href="/contactme"
              className="font-medium text-accent underline decoration-accent/40 underline-offset-4 transition hover:decoration-accent"
            >
              All my contact links are on one page
            </Link>
            .
          </p>

          <button
            type="button"
            aria-expanded={formOpen}
            aria-controls="contact-form"
            onClick={() => setFormOpen((open) => !open)}
            className="mt-8 flex min-h-12 w-full items-center justify-center rounded-full bg-white px-7 py-3.5 font-semibold text-ink transition hover:bg-sand min-[480px]:w-auto min-[480px]:inline-flex"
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
                  ref={formRef}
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
                        pattern: {
                          value: /^[a-zA-Z][a-zA-Z0-9]{2,}/,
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
                    })}
                  />
                  <button
                    type="submit"
                    disabled={sending}
                    className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-accent px-7 py-3.5 font-semibold text-ink transition hover:bg-sand disabled:cursor-not-allowed disabled:opacity-60 min-[480px]:w-fit"
                  >
                    {sending ? "Sending…" : "Send message"}
                    <Icon icon="lucide:send" aria-hidden="true" />
                  </button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>
      <ToastContainer />
    </>
  );
}
