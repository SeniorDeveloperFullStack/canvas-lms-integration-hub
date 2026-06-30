import { DataTable } from "@/components/ui/data-table";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { StatusPanel } from "@/components/ui/status-panel";
import { dashboardStats, syncLogRows } from "@/lib/placeholders";

export default function DashboardPage() {
  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Operational overview for Canvas data ingestion, normalized LMS records, and upcoming Lambda sync activity."
        action="Run sync"
      />
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {dashboardStats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </section>
      <section className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <DataTable
          columns={["Job", "Status", "Result", "Finished"]}
          rows={syncLogRows}
        />
        <StatusPanel
          title="Next integration milestone"
          status="Planned"
          description="The next phase will connect a real Canvas developer token, persist API responses through Prisma, and move sync execution into AWS Lambda workers."
        />
      </section>
    </>
  );
}
