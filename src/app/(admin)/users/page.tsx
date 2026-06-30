import { DataTable } from "@/components/ui/data-table";
import { PageHeader } from "@/components/ui/page-header";
import { prisma } from "@/lib/prisma";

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
        action="Import users"
      />
      <DataTable columns={["Name", "Email", "Role", "Status", "Enrollments"]} rows={rows} />
    </>
  );
}
