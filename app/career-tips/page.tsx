import type { Metadata } from "next";
import Placeholder from "@/components/Placeholder";

export const metadata: Metadata = { title: "Career Tips" };

export default function CareerTipsPage() {
  return (
    <Placeholder title="Career Tips" phase="Phase 2">
      Articles on CV writing, interview preparation and job-search guidance
      will be published here. Nothing is posted yet.
    </Placeholder>
  );
}
