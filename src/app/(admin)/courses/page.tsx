import { DataTable } from "@/components/ui/data-table";
import { PageHeader } from "@/components/ui/page-header";
import { prisma } from "@/lib/prisma";

export default async function CoursesPage() {
  const courses = await prisma.course.findMany({
    include: { _count: { select: { enrollments: true } } },
    orderBy: { courseCode: "asc" }
  });

  const rows = courses.map((course) => [
    course.courseCode,
    course.name,
    course.term ?? "Unassigned",
    course.workflowState,
    course._count.enrollments.toLocaleString()
  ]);

  return (
    <>
      <PageHeader
        title="Courses"
        description="Normalized Canvas course records loaded from the local Prisma database."
        action="Import courses"
      />
      <DataTable
        columns={["Course code", "Name", "Term", "Workflow state", "Enrollments"]}
        rows={rows}
      />
    </>
  );
}
