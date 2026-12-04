import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "FAQs" };

const faqs: { question: string; answer: React.ReactNode }[] = [
  {
    question: "Is it free to apply for jobs?",
    answer: (
      <p>
        Yes — always. Job seekers never pay anything on {site.name}: not to
        register, not to apply, not at any later stage. If anyone claiming to
        be an employer asks you for money to hire you, it is a scam. Stop,
        and report it.
      </p>
    ),
  },
  {
    question: "Why don't I see any jobs yet?",
    answer: (
      <p>
        The platform is launching in phases. Employers are being onboarded
        and verified first, because no listing can appear here until it has
        been checked. As soon as the first approved jobs are published, they
        will show on the{" "}
        <Link href="/jobs" className="font-medium text-navy-700 hover:underline">
          Find Jobs
        </Link>{" "}
        page. We would rather start empty than fill the page with listings we
        have not verified.
      </p>
    ),
  },
  {
    question: "How does job approval work?",
    answer: (
      <p>
        An employer first registers and passes admin verification. When they
        post a job, it goes to our admin team — not straight to the public.
        An admin checks that the vacancy is genuine, the details are complete
        and the salary and conditions are stated honestly. Only then does the
        listing go live, with its posting date and closing deadline shown.
        Expired listings close automatically.
      </p>
    ),
  },
  {
    question: "How do I apply for a job?",
    answer: (
      <p>
        Accounts open in the next phase. Once they do, you will register
        free, build your profile (education, experience, skills), upload
        your CV, and apply to any listing with one click. You will be able
        to follow each application as it moves from Submitted to Under
        Review, Shortlisted, Interview and the employer's final decision.
      </p>
    ),
  },
  {
    question: "How can an employer post a job?",
    answer: (
      <p>
        Register an employer account, complete your company profile, and
        wait for admin verification — the “Verified” mark appears only after
        that check. Then post your vacancy and submit it for approval. Once
        an admin approves it, the job is public and you can manage
        applications from your dashboard.
      </p>
    ),
  },
  {
    question: "Does it cost an employer money to post?",
    answer: (
      <p>
        Employers can start on a free plan with a limited number of standard
        posts. Paid plans with extras — such as featured placement, which is
        always clearly labelled as sponsored — will be offered as the
        platform grows. Candidates are never charged, under any plan.
      </p>
    ),
  },
  {
    question: "How do employers pay for a plan?",
    answer: (
      <p>
        There is no card payment and no payment gateway. On the{" "}
        <Link
          href="/employer/upgrade"
          className="font-medium text-navy-700 hover:underline"
        >
          upgrade page
        </Link>{" "}
        you will see the JazzCash and Easypaisa numbers to send the plan
        price to. Send the payment, then enter the transaction ID from
        your receipt on the same page. An admin verifies the payment,
        and your plan then activates for 30 days. If a payment cannot be
        verified, the plan is not activated. Plan prices and limits are
        on the{" "}
        <Link
          href="/pricing"
          className="font-medium text-navy-700 hover:underline"
        >
          pricing page
        </Link>
        .
      </p>
    ),
  },
  {
    question: "How do I report a fake job or a scam?",
    answer: (
      <p>
        Every job page has a “Report this job” link, and you can also use the{" "}
        <Link href="/contact" className="font-medium text-navy-700 hover:underline">
          contact form
        </Link>{" "}
        with the subject “Report a job / scam”. An admin reviews every
        report. If someone has already taken money from you, contact your
        bank or wallet provider immediately and report it to the FIA's cyber
        crime wing. Our{" "}
        <Link
          href="/career-tips/spot-fake-job-ads-and-scams"
          className="font-medium text-navy-700 hover:underline"
        >
          guide to spotting fake job ads
        </Link>{" "}
        explains the warning signs.
      </p>
    ),
  },
  {
    question: "Will you guarantee me a job?",
    answer: (
      <p>
        No — and you should never trust anyone who does. {site.name} connects
        you with verified employers and shows your applications honestly; the
        hiring decision always belongs to the employer. What we do guarantee
        is process: verified employers, reviewed listings, and a real report
        system.
      </p>
    ),
  },
  {
    question: "What happens to my CV and personal data?",
    answer: (
      <p>
        Your CV is stored privately and is shared only with employers you
        choose to apply to — employers cannot browse the CVs of people who
        have not applied to them. You can replace or delete your CV, and you
        can request deletion of your account and data. The full details are
        in our{" "}
        <Link href="/privacy" className="font-medium text-navy-700 hover:underline">
          Privacy Policy
        </Link>
        .
      </p>
    ),
  },
  {
    question: "I am an employer. How do I get the Verified mark?",
    answer: (
      <p>
        Register your company and submit the verification details the form
        asks for. An admin reviews them — this can include checking your
        business registration and contacting you on your official number.
        The mark is added only after the review passes, and it can be
        removed if a company breaks the platform rules.
      </p>
    ),
  },
];

export default function FaqsPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-12">
      <h1 className="section-title">Frequently Asked Questions</h1>
      <p className="mt-3 leading-relaxed text-slate-600">
        Straight answers about how {site.name} works. If your question is not
        here, ask us through the{" "}
        <Link href="/contact" className="font-medium text-navy-700 hover:underline">
          contact page
        </Link>
        .
      </p>

      <div className="mt-8 grid gap-4">
        {faqs.map((faq) => (
          <details
            key={faq.question}
            className="group rounded-2xl bg-white p-5 shadow ring-1 ring-navy-200"
          >
            <summary className="cursor-pointer list-none font-bold text-navy-950 marker:hidden [&::-webkit-details-marker]:hidden">
              <span className="flex items-center justify-between gap-3">
                {faq.question}
                <span
                  aria-hidden
                  className="text-navy-400 transition group-open:rotate-45"
                >
                  +
                </span>
              </span>
            </summary>
            <div className="mt-3 leading-relaxed text-slate-700">
              {faq.answer}
            </div>
          </details>
        ))}
      </div>
    </main>
  );
}
