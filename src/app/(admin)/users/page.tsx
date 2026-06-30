import { SyncActions } from "@/components/sync/sync-actions";
import { DataTable } from "@/components/ui/data-table";
import { PageHeader } from "@/components/ui/page-header";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function UsersPage() {
  const users = await prisma.user.findMany({
    include: { _count: { select: { enrollments: true } } },
    orderBy: [{ role: "asc" }, { name: "asc" }]
  });

  const rows = users.map((user) => [
    user.name,
    user.email,
    user.role,
    user.workflowState,
    user._count.enrollments.toLocaleString()
  ]);

  return (
    <>
      <PageHeader
        title="Users"
        description="Canvas users synchronized into the local Prisma database."
      />
      <SyncActions actions={[{ label: "Sync Users", endpoint: "/api/sync/users" }]} />
      <DataTable columns={["Name", "Email", "Role", "Status", "Enrollments"]} rows={rows} />
    </>
  );
}
