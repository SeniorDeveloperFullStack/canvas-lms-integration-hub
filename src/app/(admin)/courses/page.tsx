import { DataTable } from "@/components/ui/data-table";
import { PageHeader } from "@/components/ui/page-header";
import { courseRows } from "@/lib/placeholders";

export default function CoursesPage() {
  return (
    <>
      <PageHeader
        title="Courses"
        description="Normalized Canvas course records staged for PostgreSQL storage and dashboard review."
        action="Import courses"
      />
      <DataTable
        columns={["Course code", "Name", "Term", "Workflow state", "Enrollments"]}
        rows={courseRows}
      />
    </>
  );
}
