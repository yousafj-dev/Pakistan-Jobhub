import type { Metadata } from "next";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-12">
      <h1 className="section-title">Privacy Policy</h1>
      <div className="empty-state mt-6 text-left">
        <p className="font-medium text-slate-600">
          The full Privacy Policy for {site.name} will be published here
          before launch.
        </p>
        <p className="mt-2 text-sm">
          It will explain what candidate data is collected, how CVs and
          contact details are shared with employers (only with candidate
          consent), data retention, and how to request correction or deletion
          of your data. The platform is still in development and does not
          collect any user data yet.
        </p>
      </div>
    </main>
  );
}
