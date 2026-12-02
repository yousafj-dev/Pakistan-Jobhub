import type { Metadata } from "next";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Terms & Conditions" };

export default function TermsPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-12">
      <h1 className="section-title">Terms &amp; Conditions</h1>
      <div className="empty-state mt-6 text-left">
        <p className="font-medium text-slate-600">
          The full Terms &amp; Conditions for {site.name} will be published
          here before launch.
        </p>
        <p className="mt-2 text-sm">
          They will cover candidate and employer rules, including: employers
          must post accurate vacancies; fake jobs, advance-fee recruitment
          scams and misleading salary claims are prohibited; every listing
          requires admin approval before it becomes public; and {site.name}{" "}
          never guarantees employment to any candidate.
        </p>
      </div>
    </main>
  );
}
