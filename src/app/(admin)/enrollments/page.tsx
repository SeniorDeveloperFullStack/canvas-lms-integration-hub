import { DataTable } from "@/components/ui/data-table";
import { PageHeader } from "@/components/ui/page-header";
import { enrollmentRows } from "@/lib/placeholders";

export default function EnrollmentsPage() {
  return (
    <>
      <PageHeader
        title="Enrollments"
        description="Course membership records that will connect users, courses, and Canvas enrollment states."
        action="Import enrollments"
      />
      <DataTable
        columns={["User", "Course", "Enrollment type", "State"]}
        rows={enrollmentRows}
      />
    </>
  );
}
