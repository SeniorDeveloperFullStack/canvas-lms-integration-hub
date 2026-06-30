"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type SyncAction = {
  label: string;
  endpoint: string;
};

type SyncSource = "mock" | "real";

type SyncActionsProps = {
  actions?: SyncAction[];
};

const defaultActions: SyncAction[] = [
  { label: "Sync Courses", endpoint: "/api/sync/courses" },
  { label: "Sync Users", endpoint: "/api/sync/users" },
  { label: "Sync Enrollments", endpoint: "/api/sync/enrollments" },
  { label: "Full Sync", endpoint: "/api/sync/full" }
];

export function SyncActions({ actions = defaultActions }: SyncActionsProps) {
  const router = useRouter();
  const [source, setSource] = useState<SyncSource>("mock");
  const [activeEndpoint, setActiveEndpoint] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);

  async function handleSync(action: SyncAction) {
    setActiveEndpoint(action.endpoint);
    setMessage(null);
    setIsError(false);

    try {
      const endpoint = `${action.endpoint}?source=${source}`;
      const response = await fetch(endpoint, { method: "POST" });
      const result = (await response.json()) as { message?: string; recordsSynced?: number };

      if (!response.ok) {
        throw new Error(result.message ?? "Sync failed.");
      }

      const records = typeof result.recordsSynced === "number" ? result.recordsSynced : 0;
      const sourceLabel = source === "mock" ? "Mock" : "Real Canvas API";
      setMessage(`${sourceLabel} ${action.label.toLowerCase()} completed. ${records.toLocaleString()} records synced.`);
      router.refresh();
    } catch (error) {
      setIsError(true);
      setMessage(error instanceof Error ? error.message : "Sync failed.");
      router.refresh();
    } finally {
      setActiveEndpoint(null);
    }
  }

  return (
    <section className="rounded border border-slate-200 bg-white p-4 shadow-soft">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <label htmlFor="sync-source" className="text-sm font-semibold text-ink">
            Select Sync Source
          </label>
          <select
            id="sync-source"
            value={source}
            onChange={(event) => setSource(event.target.value as SyncSource)}
            className="mt-2 h-10 rounded border border-slate-300 bg-white px-3 text-sm text-ink shadow-sm focus:border-lagoon focus:outline-none focus:ring-2 focus:ring-teal-100"
          >
            <option value="mock">Mock</option>
            <option value="real">Real Canvas API</option>
          </select>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {actions.map((action) => {
            const isLoading = activeEndpoint === action.endpoint;
            const disabled = activeEndpoint !== null;

            return (
              <button
                key={action.endpoint}
                type="button"
                onClick={() => handleSync(action)}
                disabled={disabled}
                className="rounded bg-lagoon px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                {isLoading ? "Syncing..." : action.label}
              </button>
            );
          })}
        </div>
      </div>
      {message ? (
        <p className={isError ? "mt-3 text-sm font-medium text-red-700" : "mt-3 text-sm font-medium text-emerald-700"}>
          {message}
        </p>
      ) : null}
    </section>
  );
}
