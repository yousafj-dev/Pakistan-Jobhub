import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Terms & Conditions" };

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-8">
      <h2 className="text-lg font-bold text-navy-950">{title}</h2>
      <div className="mt-2.5 space-y-3 leading-relaxed text-slate-700">
        {children}
      </div>
    </section>
  );
}

export default function TermsPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-12">
      <h1 className="section-title">Terms &amp; Conditions</h1>
      <p className="mt-3 leading-relaxed text-slate-600">
        These terms govern your use of {site.name}, a job portal for Pakistan.
        By using the platform you agree to them. If you do not agree, please
        do not use the service.
      </p>
      <p className="mt-2 text-sm text-slate-500">
        Last updated: December 2026. The platform is currently in development;
        accounts and job posting open in later phases, and these terms apply
        as each feature launches.
      </p>

      <Section title="1. What this platform is — and is not">
        <p>
          {site.name} is a place where employers publish vacancies and job
          seekers apply to them. We are not an employer, a recruitment agent
          or a party to any hiring decision. We review listings before
          publication as a safety measure, but the employer alone is
          responsible for the accuracy of a listing and for every hiring
          decision.
        </p>
        <p>
          <strong>We never guarantee employment</strong> to any job seeker, and
          no one acting for {site.name} will ever promise you a job — or charge
          you a fee — in exchange for one.
        </p>
      </Section>

      <Section title="2. Accounts">
        <ul className="list-disc space-y-1.5 pl-5">
          <li>You must provide accurate information when registering and keep it up to date.</li>
          <li>You are responsible for keeping your password private and for activity under your account.</li>
          <li>Job seeker, employer and admin roles are separate; an employer account cannot be used as a job seeker account and vice versa.</li>
          <li>We may suspend or remove accounts that break these terms.</li>
        </ul>
      </Section>

      <Section title="3. Job seekers">
        <ul className="list-disc space-y-1.5 pl-5">
          <li>Applying for jobs is <strong>always free</strong>. We will never charge you to apply, and you should never pay an employer to hire you either.</li>
          <li>Your profile, education, experience and CV must be truthful. False qualifications can lead to removal and will be found out in verification.</li>
          <li>An application shares your profile and CV with that employer only.</li>
          <li>An application is not a promise of an interview or a job; the employer decides.</li>
        </ul>
      </Section>

      <Section title="4. Employers">
        <ul className="list-disc space-y-1.5 pl-5">
          <li>Employer accounts require admin verification before the first listing can be published. The “Verified” mark is given only after that check.</li>
          <li>Every job listing requires <strong>admin approval before it goes public</strong>. We may edit, reject or remove listings that are incomplete, misleading or against these terms.</li>
          <li>Listings must describe a genuine vacancy at your own organisation, with accurate duties, location, and salary or salary range where stated. Do not advertise salaries or benefits you do not intend to pay.</li>
          <li>Listings must show a closing deadline; expired listings close automatically.</li>
          <li>You may only use candidate data you receive for the hiring process for your own vacancies.</li>
          <li>Employer plans, where offered, are priced in PKR. A free plan will always be available for a limited number of standard posts; paid plans add extras such as featured placement, which is always labelled as sponsored.</li>
        </ul>
      </Section>

      <Section title="5. Strictly prohibited">
        <p>The following are banned on {site.name} and lead to removal of the listing and the account:</p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>Fake jobs, or jobs posted to collect personal data or money</li>
          <li>Asking candidates for any payment — application fees, “processing”, security deposits, paid medicals, training kits or uniforms as a condition of employment</li>
          <li>Advance-fee and overseas-placement scams</li>
          <li>Invented or misleading salary, benefits or job-location claims</li>
          <li>Posting on behalf of another company without its written permission</li>
          <li>Spam, repeated duplicate listings, or listings for illegal work</li>
          <li>Asking candidates for bank PINs, passwords or documents unrelated to the hiring process</li>
        </ul>
      </Section>

      <Section title="6. Reporting and takedown">
        <p>
          Every job page has a report link, and anyone can report a listing or
          company through the{" "}
          <Link href="/contact" className="font-medium text-navy-700 hover:underline">
            contact page
          </Link>
          . Our admins review reports and may remove listings or accounts
          while investigating. If your listing was removed, you may contact us
          to appeal with evidence that it is genuine.
        </p>
      </Section>

      <Section title="7. Content you provide">
        <p>
          You keep ownership of the content you upload (your CV, company
          profile and listings). By posting it, you give us permission to
          store and display it on the platform for the purpose you provided
          it — for example, showing your listing publicly or your CV to an
          employer you applied to. Do not upload content you do not have the
          right to use.
        </p>
      </Section>

      <Section title="8. Availability and liability">
        <p>
          We work to keep the platform available and accurate, but we provide
          it “as is” without warranties. We are not liable for an employer's
          conduct, the outcome of any application, or losses from relying on a
          listing — although we act on every credible report. Nothing in these
          terms removes liability that cannot be removed under Pakistani law.
        </p>
      </Section>

      <Section title="9. Changes to these terms">
        <p>
          We may update these terms as the platform grows. Important changes
          will be noted on this page before they take effect, and continuing
          to use the platform after a change means you accept the updated
          terms.
        </p>
      </Section>

      <Section title="10. Governing law">
        <p>
          These terms are governed by the laws of Pakistan. Any dispute will
          be handled by the competent courts of Pakistan.
        </p>
      </Section>

      <Section title="11. Employer plans and payments">
        <p>
          Employers may buy a paid plan (Basic, Featured or Premium) at
          the prices shown on the{" "}
          <Link href="/pricing" className="font-medium text-navy-700 hover:underline">
            pricing page
          </Link>
          . Payment is made manually by JazzCash or Easypaisa transfer
          to the number shown on the upgrade page, and the employer
          submits the transaction reference for verification. A plan
          activates only after an admin has verified the payment, and
          then runs for 30 days from activation; when it expires, the
          account returns to the free plan. <strong>If a payment cannot
          be verified, the plan is not activated.</strong> Each plan
          limits how many active jobs the employer may run at once, as
          shown on the pricing page. Job seekers are never charged,
          under any plan.
        </p>
      </Section>

      <Section title="12. Contact">
        <p>
          Questions about these terms? Reach us through the{" "}
          <Link href="/contact" className="font-medium text-navy-700 hover:underline">
            contact page
          </Link>
          . See also our{" "}
          <Link href="/privacy" className="font-medium text-navy-700 hover:underline">
            Privacy Policy
          </Link>{" "}
          and{" "}
          <Link href="/faqs" className="font-medium text-navy-700 hover:underline">
            FAQs
          </Link>
          .
        </p>
      </Section>
    </main>
  );
}
