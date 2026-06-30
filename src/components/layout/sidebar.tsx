"use client";

import clsx from "clsx";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { navigation } from "@/lib/navigation";

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 border-r border-slate-200 bg-white lg:flex lg:flex-col">
      <div className="flex h-20 items-center gap-3 border-b border-slate-200 px-6">
        <div className="grid h-11 w-11 place-items-center rounded bg-lagoon text-sm font-bold text-white">
          CL
        </div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-lagoon">Canvas Hub</p>
          <h1 className="text-lg font-semibold text-ink">Integration Admin</h1>
        </div>
      </div>
      <nav className="flex flex-1 flex-col gap-1 px-4 py-5" aria-label="Main navigation">
        {navigation.map((item) => {
          const active = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                "flex h-11 items-center gap-3 rounded px-3 text-sm font-medium transition",
                active
                  ? "bg-teal-50 text-lagoon"
                  : "text-slate-600 hover:bg-slate-100 hover:text-ink"
              )}
            >
              <span
                className={clsx(
                  "grid h-7 w-7 place-items-center rounded text-[11px] font-bold",
                  active ? "bg-lagoon text-white" : "bg-slate-200 text-slate-600"
                )}
              >
                {item.marker}
              </span>
              {item.name}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-slate-200 p-5 text-sm text-slate-600">
        <p className="font-medium text-ink">Portfolio build</p>
        <p className="mt-1">Canvas API and Lambda sync workers are planned next.</p>
      </div>
    </aside>
  );
}
