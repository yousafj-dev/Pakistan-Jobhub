import type { Metadata } from "next";
import JobForm from "@/components/employer/JobForm";

type Params = Promise<{ id: string }>;

export const metadata: Metadata = { title: "Edit Job" };

/**
 * Edit Job — Phase 5. The shared JobForm in edit mode; it loads the
 * job only when it belongs to the signed-in employer's company.
 */
export default async function EditJobPage({ params }: { params: Params }) {
  const { id } = await params;
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-12">
      <h1 className="section-title">Edit Job</h1>
      <p className="mt-2 text-slate-600">
        Update the details below. Editing a live job takes it off the
        public site until an admin approves it again.
      </p>
      <JobForm jobId={id} />
    </main>
  );
}
