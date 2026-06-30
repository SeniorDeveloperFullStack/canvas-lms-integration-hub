import { prisma } from "@/lib/prisma";
import {
  generateMockCanvasCourses,
  generateMockCanvasEnrollments,
  generateMockCanvasUsers,
  type MockCanvasCourse,
  type MockCanvasEnrollment,
  type MockCanvasUser
} from "@/lib/canvas/mock-data";

type SyncResult = {
  jobType: string;
  status: string;
  recordsSynced: number;
  message: string;
  syncLogId: string;
};

const defaultConnection = {
  id: "seed-canvas-connection",
  name: "Example University Canvas",
  baseUrl: "https://canvas.example.edu",
  status: "CONNECTED",
  accountId: "account-100"
};

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function getCanvasConnection() {
  return prisma.canvasConnection.upsert({
    where: { id: defaultConnection.id },
    update: {
      name: defaultConnection.name,
      baseUrl: defaultConnection.baseUrl,
      status: defaultConnection.status,
      accountId: defaultConnection.accountId
    },
    create: defaultConnection
  });
}

async function runLoggedSync(
  jobType: string,
  operation: (connectionId: string) => Promise<{ recordsSynced: number; message: string }>
): Promise<SyncResult> {
  const connection = await getCanvasConnection();
  const startedAt = new Date();

  const syncLog = await prisma.syncLog.create({
    data: {
      jobType,
      status: "RUNNING",
      message: "Sync started.",
      recordsSynced: 0,
      startedAt,
      canvasConnectionId: connection.id
    }
  });

  try {
    await delay(650);
    const result = await operation(connection.id);
    const finishedAt = new Date();

    await prisma.syncLog.update({
      where: { id: syncLog.id },
      data: {
        status: "COMPLETED",
        message: result.message,
        recordsSynced: result.recordsSynced,
        finishedAt
      }
    });

    await prisma.canvasConnection.update({
      where: { id: connection.id },
      data: { status: "CONNECTED", lastSyncedAt: finishedAt }
    });

    return {
      jobType,
      status: "COMPLETED",
      recordsSynced: result.recordsSynced,
      message: result.message,
      syncLogId: syncLog.id
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Sync failed unexpectedly.";

    await prisma.syncLog.update({
      where: { id: syncLog.id },
      data: {
        status: "FAILED",
        message,
        finishedAt: new Date()
      }
    });

    return {
      jobType,
      status: "FAILED",
      recordsSynced: 0,
      message,
      syncLogId: syncLog.id
    };
  }
}

async function upsertCourses(connectionId: string, courses: MockCanvasCourse[]) {
  for (const course of courses) {
    await prisma.course.upsert({
      where: {
        canvasConnectionId_canvasId: {
          canvasConnectionId: connectionId,
          canvasId: course.canvasId
        }
      },
      update: {
        courseCode: course.courseCode,
        name: course.name,
        term: course.term,
        workflowState: course.workflowState
      },
      create: {
        canvasConnectionId: connectionId,
        ...course
      }
    });
  }

  return courses.length;
}

async function upsertUsers(connectionId: string, users: MockCanvasUser[]) {
  for (const user of users) {
    await prisma.user.upsert({
      where: {
        canvasConnectionId_canvasId: {
          canvasConnectionId: connectionId,
          canvasId: user.canvasId
        }
      },
      update: {
        name: user.name,
        email: user.email,
        role: user.role,
        workflowState: user.workflowState
      },
      create: {
        canvasConnectionId: connectionId,
        ...user
      }
    });
  }

  return users.length;
}

async function upsertEnrollments(connectionId: string, enrollments: MockCanvasEnrollment[]) {
  const courseRows = await prisma.course.findMany({
    where: { canvasConnectionId: connectionId },
    select: { id: true, canvasId: true }
  });
  const userRows = await prisma.user.findMany({
    where: { canvasConnectionId: connectionId },
    select: { id: true, canvasId: true }
  });

  const courseByCanvasId = new Map(courseRows.map((course) => [course.canvasId, course.id]));
  const userByCanvasId = new Map(userRows.map((user) => [user.canvasId, user.id]));

  for (const enrollment of enrollments) {
    const courseId = courseByCanvasId.get(enrollment.courseCanvasId);
    const userId = userByCanvasId.get(enrollment.userCanvasId);

    if (!courseId || !userId) {
      throw new Error(`Missing course or user for enrollment ${enrollment.canvasId}.`);
    }

    await prisma.enrollment.upsert({
      where: {
        canvasConnectionId_canvasId: {
          canvasConnectionId: connectionId,
          canvasId: enrollment.canvasId
        }
      },
      update: {
        courseId,
        userId,
        type: enrollment.type,
        state: enrollment.state
      },
      create: {
        canvasConnectionId: connectionId,
        canvasId: enrollment.canvasId,
        courseId,
        userId,
        type: enrollment.type,
        state: enrollment.state
      }
    });
  }

  return enrollments.length;
}

export async function syncCourses() {
  return runLoggedSync("COURSE_SYNC", async (connectionId) => {
    const courses = generateMockCanvasCourses();
    const recordsSynced = await upsertCourses(connectionId, courses);

    return {
      recordsSynced,
      message: `Synced ${recordsSynced} mock Canvas courses.`
    };
  });
}

export async function syncUsers() {
  return runLoggedSync("USER_SYNC", async (connectionId) => {
    const users = generateMockCanvasUsers();
    const recordsSynced = await upsertUsers(connectionId, users);

    return {
      recordsSynced,
      message: `Synced ${recordsSynced} mock Canvas users.`
    };
  });
}

export async function syncEnrollments() {
  return runLoggedSync("ENROLLMENT_SYNC", async (connectionId) => {
    await upsertCourses(connectionId, generateMockCanvasCourses());
    await upsertUsers(connectionId, generateMockCanvasUsers());

    const enrollments = generateMockCanvasEnrollments();
    const recordsSynced = await upsertEnrollments(connectionId, enrollments);

    return {
      recordsSynced,
      message: `Synced ${recordsSynced} mock Canvas enrollments.`
    };
  });
}

export async function syncFull() {
  return runLoggedSync("FULL_SYNC", async (connectionId) => {
    const courseCount = await upsertCourses(connectionId, generateMockCanvasCourses());
    const userCount = await upsertUsers(connectionId, generateMockCanvasUsers());
    const enrollmentCount = await upsertEnrollments(connectionId, generateMockCanvasEnrollments());
    const recordsSynced = courseCount + userCount + enrollmentCount;

    return {
      recordsSynced,
      message: `Full mock Canvas sync completed: ${courseCount} courses, ${userCount} users, ${enrollmentCount} enrollments.`
    };
  });
}
