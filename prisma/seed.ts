import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const connectionId = "seed-canvas-connection";

const courses = [
  ["course-201", "BIO-201", "Biology II", "Spring 2027", "AVAILABLE"],
  ["course-110", "ENG-110", "Composition", "Spring 2027", "AVAILABLE"],
  ["course-240", "MTH-240", "Applied Statistics", "Spring 2027", "UNPUBLISHED"],
  ["course-305", "HIS-305", "Modern World History", "Fall 2026", "COMPLETED"],
  ["course-180", "CSC-180", "Intro to Programming", "Spring 2027", "AVAILABLE"],
  ["course-410", "ART-410", "Digital Portfolio Studio", "Fall 2026", "AVAILABLE"]
] as const;

const users = [
  ["user-1001", "Avery Stone", "avery.stone@example.edu", "Student", "ACTIVE"],
  ["user-1002", "Morgan Lee", "morgan.lee@example.edu", "Teacher", "ACTIVE"],
  ["user-1003", "Jordan Patel", "jordan.patel@example.edu", "Student", "ACTIVE"],
  ["user-1004", "Casey Nguyen", "casey.nguyen@example.edu", "Admin", "ACTIVE"],
  ["user-1005", "Riley Carter", "riley.carter@example.edu", "Student", "ACTIVE"],
  ["user-1006", "Taylor Brooks", "taylor.brooks@example.edu", "Student", "ACTIVE"],
  ["user-1007", "Jamie Rivera", "jamie.rivera@example.edu", "Teacher", "ACTIVE"],
  ["user-1008", "Quinn Davis", "quinn.davis@example.edu", "Student", "INVITED"],
  ["user-1009", "Drew Simmons", "drew.simmons@example.edu", "Student", "ACTIVE"],
  ["user-1010", "Harper Kim", "harper.kim@example.edu", "Designer", "ACTIVE"],
  ["user-1011", "Skyler Reed", "skyler.reed@example.edu", "Observer", "ACTIVE"],
  ["user-1012", "Parker Evans", "parker.evans@example.edu", "Student", "ACTIVE"]
] as const;

const enrollments = [
  ["enrollment-9001", "course-201", "user-1001", "STUDENT", "ACTIVE"],
  ["enrollment-9002", "course-201", "user-1002", "TEACHER", "ACTIVE"],
  ["enrollment-9003", "course-240", "user-1003", "STUDENT", "INVITED"],
  ["enrollment-9004", "course-110", "user-1001", "STUDENT", "ACTIVE"],
  ["enrollment-9005", "course-110", "user-1007", "TEACHER", "ACTIVE"],
  ["enrollment-9006", "course-180", "user-1005", "STUDENT", "ACTIVE"],
  ["enrollment-9007", "course-180", "user-1006", "STUDENT", "ACTIVE"],
  ["enrollment-9008", "course-180", "user-1002", "TEACHER", "ACTIVE"],
  ["enrollment-9009", "course-305", "user-1009", "STUDENT", "COMPLETED"],
  ["enrollment-9010", "course-305", "user-1007", "TEACHER", "COMPLETED"],
  ["enrollment-9011", "course-410", "user-1010", "DESIGNER", "ACTIVE"],
  ["enrollment-9012", "course-410", "user-1012", "STUDENT", "ACTIVE"],
  ["enrollment-9013", "course-410", "user-1008", "STUDENT", "INVITED"],
  ["enrollment-9014", "course-240", "user-1006", "STUDENT", "ACTIVE"],
  ["enrollment-9015", "course-240", "user-1002", "TEACHER", "ACTIVE"],
  ["enrollment-9016", "course-201", "user-1011", "OBSERVER", "ACTIVE"],
  ["enrollment-9017", "course-110", "user-1004", "OBSERVER", "ACTIVE"],
  ["enrollment-9018", "course-305", "user-1003", "STUDENT", "COMPLETED"],
  ["enrollment-9019", "course-180", "user-1012", "STUDENT", "ACTIVE"],
  ["enrollment-9020", "course-201", "user-1005", "STUDENT", "ACTIVE"]
] as const;

const syncLogs = [
  ["seed-sync-log-001", "CONNECTION_CHECK", "COMPLETED", "Canvas sandbox connection validated.", 1, "2026-06-30T18:00:00.000Z", "2026-06-30T18:00:05.000Z"],
  ["seed-sync-log-002", "COURSE_SYNC", "COMPLETED", "Imported active course catalog from seeded Canvas data.", 6, "2026-06-30T18:10:00.000Z", "2026-06-30T18:10:12.000Z"],
  ["seed-sync-log-003", "USER_SYNC", "COMPLETED", "Synchronized students, teachers, admins, designers, and observers.", 12, "2026-06-30T18:12:00.000Z", "2026-06-30T18:12:18.000Z"],
  ["seed-sync-log-004", "ENROLLMENT_SYNC", "WARNING", "Two invited enrollments remain pending confirmation.", 20, "2026-06-30T18:15:00.000Z", "2026-06-30T18:15:21.000Z"],
  ["seed-sync-log-005", "COURSE_SYNC", "COMPLETED", "No course changes detected on follow-up scan.", 0, "2026-06-30T19:10:00.000Z", "2026-06-30T19:10:04.000Z"],
  ["seed-sync-log-006", "USER_SYNC", "COMPLETED", "User roster matched local database state.", 0, "2026-06-30T19:12:00.000Z", "2026-06-30T19:12:06.000Z"],
  ["seed-sync-log-007", "ENROLLMENT_SYNC", "COMPLETED", "Enrollment reconciliation completed successfully.", 20, "2026-06-30T19:15:00.000Z", "2026-06-30T19:15:16.000Z"],
  ["seed-sync-log-008", "CONNECTION_CHECK", "COMPLETED", "Canvas token health check passed.", 1, "2026-06-30T20:00:00.000Z", "2026-06-30T20:00:03.000Z"],
  ["seed-sync-log-009", "COURSE_SYNC", "FAILED", "Simulated timeout while polling archived courses.", 0, "2026-06-30T20:10:00.000Z", "2026-06-30T20:10:31.000Z"],
  ["seed-sync-log-010", "COURSE_SYNC", "COMPLETED", "Retry succeeded for archived course polling.", 1, "2026-06-30T20:14:00.000Z", "2026-06-30T20:14:08.000Z"]
] as const;

async function main() {
  const connection = await prisma.canvasConnection.upsert({
    where: { id: connectionId },
    update: {
      name: "Example University Canvas",
      baseUrl: "https://canvas.example.edu",
      status: "CONNECTED",
      accountId: "account-100",
      lastSyncedAt: new Date("2026-06-30T20:14:08.000Z")
    },
    create: {
      id: connectionId,
      name: "Example University Canvas",
      baseUrl: "https://canvas.example.edu",
      status: "CONNECTED",
      accountId: "account-100",
      lastSyncedAt: new Date("2026-06-30T20:14:08.000Z")
    }
  });

  const courseByCanvasId = new Map<string, string>();
  for (const [canvasId, courseCode, name, term, workflowState] of courses) {
    const course = await prisma.course.upsert({
      where: {
        canvasConnectionId_canvasId: {
          canvasConnectionId: connection.id,
          canvasId
        }
      },
      update: { courseCode, name, term, workflowState },
      create: {
        canvasConnectionId: connection.id,
        canvasId,
        courseCode,
        name,
        term,
        workflowState
      }
    });
    courseByCanvasId.set(canvasId, course.id);
  }

  const userByCanvasId = new Map<string, string>();
  for (const [canvasId, name, email, role, workflowState] of users) {
    const user = await prisma.user.upsert({
      where: {
        canvasConnectionId_canvasId: {
          canvasConnectionId: connection.id,
          canvasId
        }
      },
      update: { name, email, role, workflowState },
      create: {
        canvasConnectionId: connection.id,
        canvasId,
        name,
        email,
        role,
        workflowState
      }
    });
    userByCanvasId.set(canvasId, user.id);
  }

  for (const [canvasId, courseCanvasId, userCanvasId, type, state] of enrollments) {
    const courseId = courseByCanvasId.get(courseCanvasId);
    const userId = userByCanvasId.get(userCanvasId);

    if (!courseId || !userId) {
      throw new Error(`Missing seed relation for enrollment ${canvasId}`);
    }

    await prisma.enrollment.upsert({
      where: {
        canvasConnectionId_canvasId: {
          canvasConnectionId: connection.id,
          canvasId
        }
      },
      update: { courseId, userId, type, state },
      create: {
        canvasConnectionId: connection.id,
        canvasId,
        courseId,
        userId,
        type,
        state
      }
    });
  }

  for (const [id, jobType, status, message, recordsSeen, startedAt, finishedAt] of syncLogs) {
    await prisma.syncLog.upsert({
      where: { id },
      update: {
        canvasConnectionId: connection.id,
        jobType,
        status,
        message,
        recordsSeen,
        startedAt: new Date(startedAt),
        finishedAt: new Date(finishedAt)
      },
      create: {
        id,
        canvasConnectionId: connection.id,
        jobType,
        status,
        message,
        recordsSeen,
        startedAt: new Date(startedAt),
        finishedAt: new Date(finishedAt)
      }
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
