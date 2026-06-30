import { DataTable } from "@/components/ui/data-table";
import { PageHeader } from "@/components/ui/page-header";
import { userRows } from "@/lib/placeholders";

export default function UsersPage() {
  return (
    <>
      <PageHeader
        title="Users"
        description="Canvas users ready to be synchronized into the local PostgreSQL model."
        action="Import users"
      />
      <DataTable columns={["Name", "Email", "Role", "Status"]} rows={userRows} />
    </>
  );
}
