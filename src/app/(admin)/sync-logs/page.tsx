import { SyncActions } from "@/components/sync/sync-actions";
import { DataTable } from "@/components/ui/data-table";
import { PageHeader } from "@/components/ui/page-header";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

function formatDateTime(date: Date | null) {
  if (!date) {
    return "Not finished";
  }

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit"
  }).format(date);
}

export default async function SyncLogsPage() {
  const syncLogs = await prisma.syncLog.findMany({
    include: { canvasConnection: true },
    orderBy: { startedAt: "desc" },
    take: 25
  });

  const rows = syncLogs.map((log) => [
    log.jobType.replaceAll("_", " "),
    log.status,
    log.message,
    log.recordsSynced.toLocaleString(),
    formatDateTime(log.finishedAt)
  ]);

  return (
    <>
      <PageHeader
        title="Sync Logs"
        description="Audit trail for mock Canvas ingestion jobs, retries, warnings, and future Lambda worker outcomes."
      />
      <SyncActions />
      <DataTable
        columns={["Job", "Status", "Message", "Records", "Finished"]}
        rows={rows}
      />
    </>
  );
}
