import Link from "next/link";
import { navigation } from "@/lib/navigation";

export function Topbar() {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex min-h-20 w-full max-w-7xl flex-col gap-3 px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-lagoon">Canvas LMS Integration Hub</p>
            <p className="text-xl font-semibold text-ink">Admin Dashboard</p>
          </div>
          <div className="rounded border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-800">
            Sandbox connected
          </div>
        </div>
        <nav className="flex gap-2 overflow-x-auto pb-1 lg:hidden" aria-label="Mobile navigation">
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="shrink-0 rounded border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700"
            >
              {item.name}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
