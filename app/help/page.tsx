import type { Metadata } from "next";
import Placeholder from "@/components/Placeholder";

export const metadata: Metadata = { title: "Help & FAQs" };

export default function HelpPage() {
  return (
    <Placeholder title="Help & FAQs" phase="Phase 2">
      Help articles and frequently asked questions — including how to report a
      suspicious job — will be published here before launch.
    </Placeholder>
  );
}
