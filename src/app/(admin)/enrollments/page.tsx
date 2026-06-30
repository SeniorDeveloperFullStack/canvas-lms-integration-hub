import { DataTable } from "@/components/ui/data-table";
import { PageHeader } from "@/components/ui/page-header";
import { prisma } from "@/lib/prisma";

export default async function EnrollmentsPage() {
  const enrollments = await prisma.enrollment.findMany({
    include: {
      course: true,
      user: true
    },
    orderBy: [{ course: { courseCode: "asc" } }, { user: { name: "asc" } }]
  });

  const rows = enrollments.map((enrollment) => [
    enrollment.user.name,
    enrollment.course.courseCode,
    enrollment.course.name,
    enrollment.type,
    enrollment.state
  ]);

  return (
    <>
      <PageHeader
        title="Enrollments"
        description="Course membership records connecting Canvas users, courses, and enrollment states."
        action="Import enrollments"
      />
      <DataTable
        columns={["User", "Course", "Course name", "Enrollment type", "State"]}
        rows={rows}
      />
    </>
  );
}
