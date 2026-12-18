import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Privacy Policy" };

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

export default function PrivacyPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-12">
      <h1 className="section-title">Privacy Policy</h1>
      <p className="mt-3 leading-relaxed text-slate-600">
        This policy explains what information {site.name} collects, why we
        collect it, who it is shared with, and the choices you have. {site.name}{" "}
        is a job portal for Pakistan that connects job seekers with employers,
        with every job listing reviewed by an admin before it is published.
      </p>
      <p className="mt-2 text-sm text-slate-500">
        Last updated: December 2026. The platform is currently in development
        and accounts are not open yet; this policy describes how data will be
        handled as each feature launches.
      </p>

      <Section title="1. Information we collect">
        <p>
          <strong>Account information.</strong> When you register, we collect
          your name, email address and a password. Passwords are stored only
          as secure hashes — we never store or see your plain-text password.
        </p>
        <p>
          <strong>Job seeker profiles.</strong> If you create a candidate
          profile, we store the details you provide: education, work
          experience, skills, city, and your CV file if you upload one.
        </p>
        <p>
          <strong>Employer information.</strong> If you register a company, we
          store the company name, contact details, business information and
          any verification documents you submit for admin review.
        </p>
        <p>
          <strong>Activity information.</strong> We keep records needed to run
          the service: jobs you apply to, jobs you save, listings an employer
          posts, application statuses, and reports you submit about a listing.
        </p>
        <p>
          <strong>Technical information.</strong> Like most websites, we
          receive basic technical data such as your browser type, device type
          and pages visited, used to keep the site working and secure.
        </p>
      </Section>

      <Section title="2. How we use your information">
        <ul className="list-disc space-y-1.5 pl-5">
          <li>To create and operate your account</li>
          <li>To show your applications to the employers you apply to</li>
          <li>To verify employers and review job listings before publication</li>
          <li>To send you service emails, such as email verification, password resets and application status updates</li>
          <li>To investigate reports of fake jobs, scams or misuse</li>
          <li>To improve the platform and fix problems</li>
        </ul>
        <p>
          We do not sell your personal information. We do not use your CV or
          profile for advertising by third parties.
        </p>
      </Section>

      <Section title="3. Who your information is shared with">
        <p>
          <strong>Employers you apply to.</strong> When you apply for a job,
          the employer receives your profile and CV for that application —
          because you chose to apply. Employers cannot browse or download the
          CVs of candidates who have not applied to them.
        </p>
        <p>
          <strong>Our admins.</strong> A small admin team can access accounts,
          employer verification material and listings as needed to verify
          employers, approve jobs, and act on reports.
        </p>
        <p>
          <strong>Service providers.</strong> We use established providers for
          hosting, database, file storage and email delivery. They process
          data only to provide those services to us.
        </p>
        <p>
          <strong>Legal requirements.</strong> We may disclose information if
          required by Pakistani law or a valid court order, or to protect
          users from fraud.
        </p>
      </Section>

      <Section title="4. Your CV and documents">
        <p>
          CVs are stored in private storage, not on a public link. Your CV is
          shared only with employers you apply to. You can replace or delete
          your CV from your profile at any time once accounts are live. Never
          include information in your CV that a job does not need — such as
          your CNIC number — until an employer formally asks for it during
          hiring.
        </p>
      </Section>

      <Section title="5. Cookies">
        <p>
          We use essential cookies to keep you signed in and to remember basic
          preferences. We also use Google AdSense to show advertisements on
          this site. Google and its partners use cookies, including the
          DoubleClick cookie, to serve ads based on your visits to this site
          and other sites on the internet. You can opt out of personalised
          advertising by visiting Google Ads Settings
          (https://www.google.com/settings/ads), and you can control or
          delete cookies in your browser settings. We do not sell your
          personal information, and your CV and profile are never used for
          advertising.
        </p>
      </Section>

      <Section title="6. How long we keep data">
        <p>
          We keep account data while your account is active. If you delete
          your account, your profile and CV are deleted, except for limited
          records we must keep for security, fraud prevention or legal
          reasons (for example, records of scam reports and admin actions).
          Job listings removed by an employer or admin are no longer shown
          publicly.
        </p>
      </Section>

      <Section title="7. Your rights">
        <p>You can, at any time:</p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>View and correct the information in your profile</li>
          <li>Download or delete your uploaded CV</li>
          <li>Ask us what personal data we hold about you</li>
          <li>Request deletion of your account and personal data</li>
        </ul>
        <p>
          Once accounts are live, most of this is self-service in your profile
          settings. You can also reach us through the{" "}
          <Link href="/contact" className="font-medium text-navy-700 hover:underline">
            contact page
          </Link>
          .
        </p>
      </Section>

      <Section title="8. Security">
        <p>
          We use password hashing, access controls and role-based permissions
          so that candidates, employers and admins can each only access what
          their role requires. No online service can promise perfect security,
          so please use a unique password and tell us immediately if you
          suspect someone else has accessed your account.
        </p>
      </Section>

      <Section title="9. Who can use this service">
        <p>
          {site.name} is intended for people of legal working age in Pakistan
          and for legitimate employers hiring in Pakistan. Accounts found to
          be used for scams or fraud are removed.
        </p>
      </Section>

      <Section title="10. Changes to this policy">
        <p>
          If we change how we handle personal data in an important way, we
          will update this page and note the change here before it takes
          effect.
        </p>
      </Section>

      <Section title="11. Contact us">
        <p>
          Questions about this policy or your data? Reach us through the{" "}
          <Link href="/contact" className="font-medium text-navy-700 hover:underline">
            contact page
          </Link>
          .
        </p>
      </Section>
    </main>
  );
}
