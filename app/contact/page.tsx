import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Contact Us" };

const subjects = [
  "General question",
  "Report a job / scam",
  "Employer enquiry",
  "Technical problem",
  "Other",
];

function InfoCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-navy-100">
      <h2 className="font-bold text-navy-950">{title}</h2>
      <div className="mt-2 text-sm leading-relaxed text-slate-600">
        {children}
      </div>
    </div>
  );
}

/**
 * Contact — Phase 2 complete.
 * The form is fully rendered, but sending activates with the accounts
 * phase. The submit button is therefore disabled with an honest note —
 * the form never pretends a message was sent.
 */
export default function ContactPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-12">
      <h1 className="section-title">Contact Us</h1>
      <p className="mt-2 max-w-2xl text-slate-600">
        Questions, employer enquiries, or a listing that looks wrong — this
        is the right place. Please read the short notes below first; many
        questions are already answered in the{" "}
        <Link href="/faqs" className="font-medium text-navy-700 hover:underline">
          FAQs
        </Link>
        .
      </p>

      <div className="mt-8 grid gap-5 md:grid-cols-3">
        <InfoCard title="Report a job or scam">
          <p>
            Every job page has a “Report this job” link — that is the fastest
            way to flag a listing. You can also use the form on this page with
            the subject “Report a job / scam”. An admin reviews every report.
          </p>
          <p className="mt-2">
            If someone has already taken money from you, contact your bank or
            wallet provider immediately and report it to the FIA's cyber crime
            wing. Never pay anyone for a job.
          </p>
        </InfoCard>
        <InfoCard title="Employers">
          <p>
            For questions about registering your company, verification, or
            posting a vacancy, use the form with the subject “Employer
            enquiry”. Employer accounts are verified by an admin before the
            first listing can go live.
          </p>
        </InfoCard>
        <InfoCard title="Job seekers">
          <p>
            Applying on {site.name} is always free, and accounts open in the
            next phase. For CV and interview guidance, see our free{" "}
            <Link
              href="/career-tips"
              className="font-medium text-navy-700 hover:underline"
            >
              Career Tips
            </Link>{" "}
            articles.
          </p>
        </InfoCard>
      </div>

      <section className="mt-10 max-w-2xl rounded-2xl bg-white p-6 shadow-sm ring-1 ring-navy-100">
        <h2 className="text-lg font-bold text-navy-950">Send a message</h2>
        <form className="mt-5 space-y-5" aria-describedby="form-note">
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
                className="input-field mt-2"
                placeholder="Full name"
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
                className="input-field mt-2"
                placeholder="you@example.com"
              />
            </div>
          </div>

          <div>
            <label htmlFor="subject" className="text-sm font-semibold text-navy-900">
              Subject
            </label>
            <select id="subject" name="subject" className="input-field mt-2" defaultValue={subjects[0]}>
              {subjects.map((subject) => (
                <option key={subject} value={subject}>
                  {subject}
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
              className="input-field mt-2"
              placeholder="Write your message. If you are reporting a job, include the job title and company name."
            />
          </div>

          <button
            type="submit"
            disabled
            className="btn-primary w-full cursor-not-allowed opacity-50 sm:w-auto"
          >
            Send Message
          </button>
          <p id="form-note" className="text-sm text-slate-500">
            Message sending opens with the accounts phase — this form does not
            send anything yet, and nothing you type here is stored. Until
            then, please use the report link on any job listing for urgent
            listing problems.
          </p>
        </form>
      </section>
    </main>
  );
}
