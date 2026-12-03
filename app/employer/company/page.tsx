import type { Metadata } from "next";
import CompanyForm from "@/components/employer/CompanyForm";

export const metadata: Metadata = { title: "Company Profile" };

/**
 * Company Profile — Phase 5. Create or edit the company that this
 * employer account posts jobs under. Gating (sign-in + employer role)
 * happens inside the form component.
 */
export default function CompanyProfilePage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-12">
      <h1 className="section-title">Company Profile</h1>
      <p className="mt-2 text-slate-600">
        This is how job seekers will see your company. An admin verifies
        every company before it appears in the public Companies
        directory.
      </p>
      <CompanyForm />
    </main>
  );
}
