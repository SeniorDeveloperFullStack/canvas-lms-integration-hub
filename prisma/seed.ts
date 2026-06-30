import { PrismaClient } from "@prisma/client";
import {
  generateMockCanvasCourses,
  generateMockCanvasEnrollments,
  generateMockCanvasUsers
} from "../src/lib/canvas/mock-data";

const prisma = new PrismaClient();
const connectionId = "seed-canvas-connection";

const syncLogs = [
  ["seed-sync-log-001", "CONNECTION_CHECK", "COMPLETED", "Canvas sandbox connection validated.", 1, "2026-06-30T18:00:00.000Z", "2026-06-30T18:00:05.000Z"],
  ["seed-sync-log-002", "COURSE_SYNC", "COMPLETED", "Imported active course catalog from seeded Canvas data.", 8, "2026-06-30T18:10:00.000Z", "2026-06-30T18:10:12.000Z"],
  ["seed-sync-log-003", "USER_SYNC", "COMPLETED", "Synchronized students, teachers, admins, designers, and observers.", 14, "2026-06-30T18:12:00.000Z", "2026-06-30T18:12:18.000Z"],
  ["seed-sync-log-004", "ENROLLMENT_SYNC", "WARNING", "Two invited enrollments remain pending confirmation.", 24, "2026-06-30T18:15:00.000Z", "2026-06-30T18:15:21.000Z"],
  ["seed-sync-log-005", "COURSE_SYNC", "COMPLETED", "No course changes detected on follow-up scan.", 0, "2026-06-30T19:10:00.000Z", "2026-06-30T19:10:04.000Z"],
  ["seed-sync-log-006", "USER_SYNC", "COMPLETED", "User roster matched local database state.", 0, "2026-06-30T19:12:00.000Z", "2026-06-30T19:12:06.000Z"],
  ["seed-sync-log-007", "ENROLLMENT_SYNC", "COMPLETED", "Enrollment reconciliation completed successfully.", 24, "2026-06-30T19:15:00.000Z", "2026-06-30T19:15:16.000Z"],
  ["seed-sync-log-008", "CONNECTION_CHECK", "COMPLETED", "Canvas token health check passed.", 1, "2026-06-30T20:00:00.000Z", "2026-06-30T20:00:03.000Z"],
  ["seed-sync-log-009", "COURSE_SYNC", "FAILED", "Simulated timeout while polling archived courses.", 0, "2026-06-30T20:10:00.000Z", "2026-06-30T20:10:31.000Z"],
  ["seed-sync-log-010", "FULL_SYNC", "COMPLETED", "Full mock Canvas sync completed for local development.", 46, "2026-06-30T20:14:00.000Z", "2026-06-30T20:14:08.000Z"]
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
  for (const courseData of generateMockCanvasCourses()) {
    const course = await prisma.course.upsert({
      where: {
        canvasConnectionId_canvasId: {
          canvasConnectionId: connection.id,
          canvasId: courseData.canvasId
        }
      },
      update: courseData,
      create: {
        canvasConnectionId: connection.id,
        ...courseData
      }
    });
    courseByCanvasId.set(course.canvasId, course.id);
  }

  const userByCanvasId = new Map<string, string>();
  for (const userData of generateMockCanvasUsers()) {
    const user = await prisma.user.upsert({
      where: {
        canvasConnectionId_canvasId: {
          canvasConnectionId: connection.id,
          canvasId: userData.canvasId
        }
      },
      update: userData,
      create: {
        canvasConnectionId: connection.id,
        ...userData
      }
    });
    userByCanvasId.set(user.canvasId, user.id);
  }

  for (const enrollmentData of generateMockCanvasEnrollments()) {
    const courseId = courseByCanvasId.get(enrollmentData.courseCanvasId);
    const userId = userByCanvasId.get(enrollmentData.userCanvasId);

    if (!courseId || !userId) {
      throw new Error(`Missing seed relation for enrollment ${enrollmentData.canvasId}`);
    }

    await prisma.enrollment.upsert({
      where: {
        canvasConnectionId_canvasId: {
          canvasConnectionId: connection.id,
          canvasId: enrollmentData.canvasId
        }
      },
      update: {
        courseId,
        userId,
        type: enrollmentData.type,
        state: enrollmentData.state
      },
      create: {
        canvasConnectionId: connection.id,
        canvasId: enrollmentData.canvasId,
        courseId,
        userId,
        type: enrollmentData.type,
        state: enrollmentData.state
      }
    });
  }

  for (const [id, jobType, status, message, recordsSynced, startedAt, finishedAt] of syncLogs) {
    await prisma.syncLog.upsert({
      where: { id },
      update: {
        canvasConnectionId: connection.id,
        jobType,
        status,
        message,
        recordsSynced,
        startedAt: new Date(startedAt),
        finishedAt: new Date(finishedAt)
      },
      create: {
        id,
        canvasConnectionId: connection.id,
        jobType,
        status,
        message,
        recordsSynced,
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
