import { DataTable } from "@/components/ui/data-table";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { StatusPanel } from "@/components/ui/status-panel";
import { SyncActions } from "@/components/sync/sync-actions";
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

export default async function DashboardPage() {
  const [courseCount, userCount, enrollmentCount, latestSyncLog, recentSyncLogs] =
    await Promise.all([
      prisma.course.count(),
      prisma.user.count(),
      prisma.enrollment.count(),
      prisma.syncLog.findFirst({ orderBy: { startedAt: "desc" } }),
      prisma.syncLog.findMany({ orderBy: { startedAt: "desc" }, take: 5 })
    ]);

  const dashboardStats = [
    { label: "Courses", value: courseCount.toLocaleString(), detail: "Stored Canvas courses" },
    { label: "Users", value: userCount.toLocaleString(), detail: "Synced LMS users" },
    { label: "Enrollments", value: enrollmentCount.toLocaleString(), detail: "Course memberships" },
    {
      label: "Last sync",
      value: latestSyncLog?.status ?? "PENDING",
      detail: latestSyncLog ? formatDateTime(latestSyncLog.finishedAt) : "No sync logs yet"
    }
  ];

  const syncRows = recentSyncLogs.map((log) => [
    log.jobType.replaceAll("_", " "),
    log.status,
    `${log.recordsSynced.toLocaleString()} records`,
    formatDateTime(log.finishedAt)
  ]);

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Operational overview for mock Canvas ingestion, normalized LMS records, and upcoming Lambda sync activity."
      />
      <SyncActions />
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {dashboardStats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </section>
      <section className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <DataTable columns={["Job", "Status", "Result", "Finished"]} rows={syncRows} />
        <StatusPanel
          title="Mock sync mode"
          status="Local"
          description="Sync Now uses deterministic mock Canvas data and Prisma upserts. Real Canvas API credentials are intentionally deferred."
        />
      </section>
    </>
  );
}
