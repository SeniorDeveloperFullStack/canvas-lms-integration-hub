type StatusPanelProps = {
  title: string;
  status: string;
  description: string;
};

export function StatusPanel({ title, status, description }: StatusPanelProps) {
  return (
    <section className="rounded border border-slate-200 bg-white p-5 shadow-soft">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-base font-semibold text-ink">{title}</h3>
        <span className="rounded bg-amber-50 px-3 py-1 text-xs font-semibold uppercase text-amber-700">
          {status}
        </span>
      </div>
      <p className="mt-3 text-sm leading-6 text-slate-600">{description}</p>
    </section>
  );
}
