"use client";

import { FormEvent, useState } from "react";
import { trackEvent } from "@/lib/analytics";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL || "https://go.muharferdiansyah.my.id"
).replace(/\/$/, "");

type SubmitState = "idle" | "submitting" | "success" | "error";

export default function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // Hidden honeypot field
  const [state, setState] = useState<SubmitState>("idle");
  const [feedback, setFeedback] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === "submitting") return;

    setState("submitting");
    setFeedback("");

    try {
      const res = await fetch(`${API_BASE_URL}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          subject: subject.trim(),
          message: message.trim(),
          website,
        }),
      });

      if (res.ok) {
        setState("success");
        setFeedback("Message sent. I'll get back to you soon.");
        setName("");
        setEmail("");
        setSubject("");
        setMessage("");
        setWebsite("");
        trackEvent("contact_click", {
          channel: "contact_form",
          location: "contact",
        });
        return;
      }

      const data = (await res.json().catch(() => null)) as {
        error?: string;
      } | null;

      if (res.status === 429) {
        setState("error");
        setFeedback(
          "Too many messages sent from this connection. Please wait a few minutes or reach out via email/WhatsApp."
        );
        return;
      }

      setState("error");
      setFeedback(
        data?.error || "Could not send your message. Please check your inputs."
      );
    } catch {
      setState("error");
      setFeedback(
        "Network error while sending message. Please try again or use Email/WhatsApp below."
      );
    }
  }

  const inputClassName =
    "w-full rounded-xl border border-[var(--panel-line)] bg-white/[0.03] px-3.5 py-2.5 text-[14px] text-[var(--panel-foreground)] placeholder:text-[var(--panel-faint)] transition-colors focus:border-[var(--panel-line-strong)] focus:bg-white/[0.06] focus:outline-none";

  return (
    <div className="mx-auto mt-10 max-w-[46rem] rounded-2xl border border-[var(--panel-line)] p-5 text-left sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[var(--panel-accent)]">
          Direct Message
        </p>
        <p className="text-[12px] text-[var(--panel-faint)]">
          Delivered straight to my inbox &amp; Telegram
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-4 space-y-3.5" noValidate>
        {/* Honeypot field: stays hidden from humans, catches spam bots */}
        <input
          type="text"
          name="website"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="hidden"
        />

        <div className="grid gap-3.5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="contact-name"
              className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--panel-muted)]"
            >
              Name *
            </label>
            <input
              id="contact-name"
              type="text"
              required
              minLength={2}
              maxLength={120}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className={inputClassName}
            />
          </div>

          <div>
            <label
              htmlFor="contact-email"
              className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--panel-muted)]"
            >
              Email *
            </label>
            <input
              id="contact-email"
              type="email"
              required
              maxLength={255}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className={inputClassName}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="contact-subject"
            className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--panel-muted)]"
          >
            Subject
          </label>
          <input
            id="contact-subject"
            type="text"
            maxLength={200}
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Role inquiry, freelance project, or hello"
            className={inputClassName}
          />
        </div>

        <div>
          <label
            htmlFor="contact-message"
            className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--panel-muted)]"
          >
            Message *
          </label>
          <textarea
            id="contact-message"
            required
            minLength={10}
            maxLength={5000}
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Tell me a bit about the role or project (min. 10 characters)..."
            className={`${inputClassName} resize-y`}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="submit"
            disabled={state === "submitting"}
            className="btn-pill bg-[var(--panel-foreground)] text-[var(--panel)] transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {state === "submitting" ? "Sending..." : "Send message"}
          </button>

          {feedback && (
            <p
              role="status"
              aria-live="polite"
              className={`text-[13px] ${
                state === "success"
                  ? "text-emerald-400"
                  : "text-amber-300"
              }`}
            >
              {feedback}
            </p>
          )}
        </div>
      </form>
    </div>
  );
}
