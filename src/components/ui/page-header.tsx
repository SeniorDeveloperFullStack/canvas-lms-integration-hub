type PageHeaderProps = {
  title: string;
  description: string;
  action?: string;
};

export function PageHeader({ title, description, action }: PageHeaderProps) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="max-w-3xl">
        <h2 className="text-2xl font-semibold text-ink">{title}</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
      </div>
      {action ? (
        <button className="rounded bg-lagoon px-4 py-2 text-sm font-semibold text-white shadow-soft transition hover:bg-teal-800">
          {action}
        </button>
      ) : null}
    </div>
  );
}
