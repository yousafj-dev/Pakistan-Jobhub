"use client";

// Error boundary (production-ready list #5/#26): agar koi page crash ho
// to safed khali screen ki bajaye saaf message + dobara try ka button.
export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto max-w-xl px-4 py-16 text-center">
      <h1 className="section-title">Kuch ghalat ho gaya</h1>
      <p className="mt-3 text-slate-600 dark:text-slate-300">
        Page load nahi ho saka. Internet check karke dobara try karein —
        aap ka data mehfooz hai.
      </p>
      <button type="button" onClick={() => reset()} className="btn-primary mt-6">
        Dobara try karein
      </button>
    </main>
  );
}
