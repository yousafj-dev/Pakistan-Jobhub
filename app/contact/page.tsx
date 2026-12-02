import type { Metadata } from "next";
import Placeholder from "@/components/Placeholder";

export const metadata: Metadata = { title: "Contact Us" };

export default function ContactPage() {
  return (
    <Placeholder title="Contact Us" phase="Phase 2">
      A contact form and support details will be added here before launch.
      No contact address has been published yet.
    </Placeholder>
  );
}
