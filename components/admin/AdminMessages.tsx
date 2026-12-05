"use client";

import { useCallback, useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";
import AdminShell from "@/components/admin/AdminShell";
import { formatAdminDate, writeAuditLog } from "@/lib/admin";

/**
 * Contact messages inbox — Phase 8.
 *
 * Everything sent through the public /contact form lands in
 * contact_messages; this page is where the admin reads it. Rows
 * are newest first with an expandable body, and each message moves
 * through new → read → replied. Status changes run under the
 * Phase 8 "contact admin update" policy and each one writes an
 * audit log row. If the Phase 8 SQL has not been run yet, the
 * missing table is reported plainly instead of an empty inbox.
 */

interface ContactMessageRow {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: string;
  created_at: string;
}

const MESSAGE_STATUSES = ["new", "read", "replied"] as const;

const STATUS_CLASSES: Record<string, string> = {
  new: "bg-violet-100 text-violet-800",
  read: "bg-amber-100 text-amber-800",
  replied: "bg-emerald-100 text-emerald-800",
};

function statusLabel(status: string): string {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export default function AdminMessages() {
  return (
    <AdminShell active="messages" title="Messages">
      {({ user }) => <MessagesInner adminId={user.id} />}
    </AdminShell>
  );
}

function MessagesInner({ adminId }: { adminId: string }) {
  const [messages, setMessages] = useState<ContactMessageRow[] | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [setupMissing, setSetupMissing] = useState(false);

  const load = useCallback(async () => {
    const { data, error: queryError } = await getSupabase()
      .from("contact_messages")
      .select("id, name, email, subject, message, status, created_at")
      .order("created_at", { ascending: false })
      .limit(200);
    if (queryError) {
      if (
        queryError.code === "PGRST205" ||
        queryError.code === "42P01" ||
        queryError.message.includes("Could not find the table")
      ) {
        setSetupMissing(true);
        setMessages([]);
        return;
      }
      setError(queryError.message);
      setMessages([]);
      return;
    }
    setMessages((data ?? []) as ContactMessageRow[]);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function changeStatus(row: ContactMessageRow, next: string) {
    if (next === row.status) return;
    setBusyId(row.id);
    setNotice(null);
    setError(null);
    const { error: updateError } = await getSupabase()
      .from("contact_messages")
      .update({ status: next })
      .eq("id", row.id);
    if (updateError) {
      setError(`Could not update this message: ${updateError.message}`);
      setBusyId(null);
      return;
    }
    const audit = await writeAuditLog(
      adminId,
      "contact_message.status",
      "contact_message",
      row.id,
      { subject: row.subject, from: row.status, to: next },
    );
    setMessages((prev) =>
      (prev ?? []).map((m) => (m.id === row.id ? { ...m, status: next } : m)),
    );
    setNotice(
      audit.error
        ? `Message updated, but the audit log entry failed: ${audit.error}`
        : `Message marked as ${next}.`,
    );
    setBusyId(null);
  }

  return (
    <div className="space-y-4">
      {notice ? (
        <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800 ring-1 ring-emerald-200">
          {notice}
        </p>
      ) : null}
      {error ? (
        <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 ring-1 ring-rose-200">
          {error}
        </p>
      ) : null}

      <section className="overflow-hidden rounded-2xl bg-white shadow ring-1 ring-violet-100">
        {setupMissing ? (
          <p className="p-6 text-slate-500">
            The contact inbox is not set up yet — the{" "}
            <code className="font-semibold text-navy-900">
              contact_messages
            </code>{" "}
            table does not exist. Run{" "}
            <code className="font-semibold text-navy-900">
              docs/supabase-phase8-contact.sql
            </code>{" "}
            once in the Supabase SQL Editor, then reload this page.
          </p>
        ) : messages == null ? (
          <p className="p-6 text-slate-500">Loading messages…</p>
        ) : messages.length === 0 ? (
          <p className="p-6 text-slate-500">
            No messages yet. When a visitor sends one from the Contact
            page, it will appear here.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {messages.map((row) => {
              const expanded = expandedId === row.id;
              return (
                <li key={row.id} className="p-5">
                  <div className="flex flex-wrap items-start gap-3">
                    <button
                      type="button"
                      onClick={() => setExpandedId(expanded ? null : row.id)}
                      aria-expanded={expanded}
                      className="min-w-0 flex-1 text-left"
                    >
                      <p className="flex flex-wrap items-center gap-2 font-bold text-navy-950">
                        {row.subject}
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-1 text-sm font-semibold ${STATUS_CLASSES[row.status] ?? STATUS_CLASSES.new}`}
                        >
                          {statusLabel(row.status)}
                        </span>
                      </p>
                      <p className="mt-1 truncate text-[15px] text-slate-600">
                        {expanded ? row.message : row.message.slice(0, 140)}
                        {!expanded && row.message.length > 140 ? "…" : ""}
                      </p>
                      <p className="mt-1.5 text-sm text-slate-500">
                        From {row.name} • {row.email} •{" "}
                        {formatAdminDate(row.created_at)} •{" "}
                        <span className="font-semibold text-violet-700">
                          {expanded ? "Hide message" : "Read message"}
                        </span>
                      </p>
                    </button>
                    <label className="flex items-center gap-2 text-sm font-semibold text-slate-600">
                      Status
                      <select
                        value={row.status}
                        disabled={busyId === row.id}
                        onChange={(e) => changeStatus(row, e.target.value)}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-100 disabled:opacity-50"
                      >
                        {MESSAGE_STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {statusLabel(status)}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                  {expanded ? (
                    <div className="mt-3 rounded-xl bg-slate-50 p-4 ring-1 ring-slate-200">
                      <p className="whitespace-pre-line text-[15px] leading-relaxed text-slate-700">
                        {row.message}
                      </p>
                      <p className="mt-3 text-sm">
                        <a
                          href={`mailto:${row.email}?subject=${encodeURIComponent(`Re: ${row.subject}`)}`}
                          className="font-semibold text-violet-700 underline"
                        >
                          Reply to {row.email} by email
                        </a>
                      </p>
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
