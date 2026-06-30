import { DataTable } from "@/components/ui/data-table";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { StatusPanel } from "@/components/ui/status-panel";
import { prisma } from "@/lib/prisma";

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
    {
      label: "Enrollments",
      value: enrollmentCount.toLocaleString(),
      detail: "Course memberships"
    },
    {
      label: "Last sync",
      value: latestSyncLog?.status ?? "PENDING",
      detail: latestSyncLog ? formatDateTime(latestSyncLog.finishedAt) : "No sync logs yet"
    }
  ];

  const syncRows = recentSyncLogs.map((log) => [
    log.jobType.replaceAll("_", " "),
    log.status,
    `${log.recordsSeen.toLocaleString()} records`,
    formatDateTime(log.finishedAt)
  ]);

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
        <DataTable columns={["Job", "Status", "Result", "Finished"]} rows={syncRows} />
        <StatusPanel
          title="Next integration milestone"
          status="Planned"
          description="The next phase will connect a real Canvas developer token, persist API responses through Prisma, and move sync execution into AWS Lambda workers."
        />
      </section>
    </>
  );
}
