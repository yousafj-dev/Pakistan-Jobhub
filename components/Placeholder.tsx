interface PlaceholderProps {
  title: string;
  phase: string;
  children?: React.ReactNode;
}

/**
 * Honest "coming in a later phase" placeholder used by stub pages in
 * the Phase 1 skeleton. No fake content is ever rendered behind these.
 */
export default function Placeholder({ title, phase, children }: PlaceholderProps) {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-12">
      <h1 className="section-title">{title}</h1>
      <div className="empty-state mt-6">
        <p className="font-medium text-slate-600">This page is coming in {phase}.</p>
        {children ? <div className="mt-2 text-sm">{children}</div> : null}
      </div>
    </main>
  );
}
