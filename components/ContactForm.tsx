"use client";

import { useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";

/**
 * Contact form — Phase 8.
 *
 * Sends straight into the public.contact_messages table. No login
 * is required: visitors reporting a scam job often have no account.
 * RLS lets anyone INSERT but only admins can ever read the inbox,
 * so a sender can never see anyone else's message.
 *
 * If the Phase 8 SQL has not been run yet (table missing), the form
 * is replaced by a plain "Messages are being set up" note instead
 * of failing on submit. The probe uses a head-count select: for an
 * anonymous visitor that is refused by design (42501 / permission
 * denied = the table exists and is insert-only for them), while a
 * missing table answers PGRST205.
 */

export const CONTACT_SUBJECTS = [
  "General question",
  "Report a job or scam",
  "Employer enquiry",
  "Other",
] as const;

export type ContactSubject = (typeof CONTACT_SUBJECTS)[number];

function isMissingTableError(error: { code?: string; message?: string }): boolean {
  return (
    error.code === "PGRST205" ||
    error.code === "42P01" ||
    (error.message ?? "").includes("Could not find the table") ||
    (error.message ?? "").includes("does not exist")
  );
}

export default function ContactForm({
  initialSubject = "General question",
}: {
  initialSubject?: ContactSubject;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState<ContactSubject>(initialSubject);
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { error: probeError } = await getSupabase()
        .from("contact_messages")
        .select("id", { count: "exact", head: true });
      if (!cancelled && probeError && isMissingTableError(probeError)) {
        setUnavailable(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    const { error: insertError } = await getSupabase()
      .from("contact_messages")
      .insert({
        name: name.trim(),
        email: email.trim(),
        subject,
        message: message.trim(),
      });

    if (insertError) {
      if (isMissingTableError(insertError)) {
        setUnavailable(true);
      } else {
        setError(
          `Your message could not be sent: ${insertError.message} Please try again in a moment.`,
        );
      }
      setSubmitting(false);
      return;
    }

    setSent(true);
    setSubmitting(false);
  }

  if (unavailable) {
    return (
      <p className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-900 ring-1 ring-amber-200">
        Messages are being set up — sending opens very shortly. For an
        urgent listing problem, please use the “Report this job” link on
        the job page itself.
      </p>
    );
  }

  if (sent) {
    return (
      <div className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-900 ring-1 ring-emerald-200">
        <p className="font-semibold">Message sent — thank you.</p>
        <p className="mt-1">
          We have received your message and usually reply by email. If you
          reported a job, an admin will review the listing.
        </p>
        <button
          type="button"
          onClick={() => {
            setSent(false);
            setName("");
            setEmail("");
            setMessage("");
            setSubject(initialSubject);
          }}
          className="mt-3 font-semibold text-navy-700 hover:underline"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="text-sm font-semibold text-navy-900">
            Your name
          </label>
          <input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            required
            className="input-field mt-2"
            placeholder="Full name"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="email" className="text-sm font-semibold text-navy-900">
            Email address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            className="input-field mt-2"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>
      </div>

      <div>
        <label htmlFor="subject" className="text-sm font-semibold text-navy-900">
          Subject
        </label>
        <select
          id="subject"
          name="subject"
          className="input-field mt-2"
          value={subject}
          onChange={(event) => setSubject(event.target.value as ContactSubject)}
        >
          {CONTACT_SUBJECTS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="message" className="text-sm font-semibold text-navy-900">
          Message
        </label>
        <textarea
          id="message"
          name="message"
          rows={6}
          required
          className="input-field mt-2"
          placeholder="Write your message. If you are reporting a job, include the job title and company name."
          value={message}
          onChange={(event) => setMessage(event.target.value)}
        />
      </div>

      {error ? (
        <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 ring-1 ring-rose-200">
          {error}
        </p>
      ) : null}

      <button type="submit" className="btn-primary w-full sm:w-auto" disabled={submitting}>
        {submitting ? "Sending…" : "Send Message"}
      </button>
      <p className="text-sm text-slate-500">
        No account is needed to send a message. We reply to the email
        address you give above.
      </p>
    </form>
  );
}
