import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/lib/site";
import ContactForm, { type ContactSubject } from "@/components/ContactForm";

export const metadata: Metadata = { title: "Contact Us" };

function InfoCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl bg-white p-6 shadow ring-1 ring-navy-200">
      <h2 className="font-bold text-navy-950">{title}</h2>
      <div className="mt-2 text-sm leading-relaxed text-slate-600">
        {children}
      </div>
    </div>
  );
}

/**
 * Contact — Phase 8 complete.
 * The form sends into the contact_messages table (no login needed);
 * admins read and answer from the admin panel's Messages inbox.
 * Arriving from a job page's "Report this job" link (?subject=report)
 * pre-selects the "Report a job or scam" subject.
 */
export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ subject?: string }>;
}) {
  const params = await searchParams;
  const initialSubject: ContactSubject =
    params.subject === "report" ? "Report a job or scam" : "General question";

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
            the subject “Report a job or scam”. An admin reviews every report.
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
            Applying on {site.name} is always free — just register and apply.
            For CV and interview guidance, see our free{" "}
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

      <section className="mt-10 max-w-2xl rounded-2xl bg-white p-6 shadow ring-1 ring-navy-200">
        <h2 className="text-lg font-bold text-navy-950">Send a message</h2>
        <div className="mt-5">
          <ContactForm initialSubject={initialSubject} />
        </div>
      </section>
    </main>
  );
}
