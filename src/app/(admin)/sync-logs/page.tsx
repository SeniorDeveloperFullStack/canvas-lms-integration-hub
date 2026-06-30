import { DataTable } from "@/components/ui/data-table";
import { PageHeader } from "@/components/ui/page-header";
import { syncLogRows } from "@/lib/placeholders";

export default function SyncLogsPage() {
  return (
    <>
      <PageHeader
        title="Sync Logs"
        description="Audit trail for Canvas ingestion jobs, retries, warnings, and Lambda worker outcomes."
        action="Refresh logs"
      />
      <DataTable
        columns={["Job", "Status", "Result", "Finished"]}
        rows={syncLogRows}
      />
    </>
  );
}
