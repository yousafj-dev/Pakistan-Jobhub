import type { Metadata } from "next";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "About Us" };

export default function AboutPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-12">
      <h1 className="section-title">About {site.name}</h1>
      <div className="mt-6 space-y-4 leading-relaxed text-slate-600">
        <p>
          {site.name} is a job portal being built for Pakistan. Our goal is
          simple: help job seekers discover real vacancies, and give employers
          a straightforward way to publish vacancies and review applicants.
        </p>
        <p>
          Trust is the core of the platform. Every employer is verified and
          every job listing is approved by an admin before it becomes public,
          so fake and misleading listings are kept out. Sponsored placements
          are always clearly labelled.
        </p>
        <p>
          Job searching and applying are free for candidates — always. We
          never promise or guarantee employment; hiring decisions belong to
          employers.
        </p>
        <p className="text-sm text-slate-500">
          The platform is currently in development and has not launched yet.
        </p>
      </div>
    </main>
  );
}
