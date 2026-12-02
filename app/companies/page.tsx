import type { Metadata } from "next";
import Placeholder from "@/components/Placeholder";

export const metadata: Metadata = { title: "Companies" };

export default function CompaniesPage() {
  return (
    <Placeholder title="Companies" phase="Phase 2">
      Company profiles will be listed here once employers register and their
      companies pass admin verification. No companies are listed yet.
    </Placeholder>
  );
}
