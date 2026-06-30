import { CanvasApiClient, type CanvasCourse, type CanvasEnrollment, type CanvasUser } from "@/lib/canvas/client";
import { prisma } from "@/lib/prisma";

type SyncResult = {
  jobType: string;
  status: string;
  recordsSynced: number;
  message: string;
  syncLogId: string;
};

const realConnectionId = "real-canvas-connection";

function getCredentials() {
  const baseUrl = process.env.CANVAS_BASE_URL?.trim();
  const accessToken = process.env.CANVAS_ACCESS_TOKEN?.trim();

  if (!baseUrl || !accessToken || accessToken === "your_canvas_access_token" || accessToken === "replace-later") {
    return null;
  }

  return { baseUrl, accessToken };
}

async function getRealConnection(baseUrl?: string) {
  return prisma.canvasConnection.upsert({
    where: { id: realConnectionId },
    update: {
      name: "Real Canvas API",
      baseUrl: baseUrl ?? "Canvas credentials not configured",
      status: baseUrl ? "CONNECTED" : "ERROR"
    },
    create: {
      id: realConnectionId,
      name: "Real Canvas API",
      baseUrl: baseUrl ?? "Canvas credentials not configured",
      status: baseUrl ? "CONNECTED" : "ERROR"
    }
  });
}

async function runRealLoggedSync(
  jobType: string,
  operation: (connectionId: string, client: CanvasApiClient) => Promise<{ recordsSynced: number; message: string }>
): Promise<SyncResult> {
  const credentials = getCredentials();
  const connection = await getRealConnection(credentials?.baseUrl);
  const syncLog = await prisma.syncLog.create({
    data: {
      jobType,
      status: "RUNNING",
      message: "Real Canvas API sync started.",
      recordsSynced: 0,
      startedAt: new Date(),
      canvasConnectionId: connection.id
    }
  });

  if (!credentials) {
    const message = "Canvas credentials are not configured.";
    await prisma.syncLog.update({
      where: { id: syncLog.id },
      data: { status: "FAILED", message, finishedAt: new Date() }
    });

    return { jobType, status: "FAILED", recordsSynced: 0, message, syncLogId: syncLog.id };
  }

  try {
    const client = new CanvasApiClient(credentials.baseUrl, credentials.accessToken);
    const result = await operation(connection.id, client);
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
      data: { status: "CONNECTED", baseUrl: credentials.baseUrl, lastSyncedAt: finishedAt }
    });

    return {
      jobType,
      status: "COMPLETED",
      recordsSynced: result.recordsSynced,
      message: result.message,
      syncLogId: syncLog.id
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Real Canvas API sync failed.";

    await prisma.syncLog.update({
      where: { id: syncLog.id },
      data: { status: "FAILED", message, finishedAt: new Date() }
    });

    await prisma.canvasConnection.update({
      where: { id: connection.id },
      data: { status: "ERROR" }
    });

    return { jobType, status: "FAILED", recordsSynced: 0, message, syncLogId: syncLog.id };
  }
}

function mapCourse(course: CanvasCourse) {
  const canvasId = String(course.id);

  return {
    canvasId,
    courseCode: course.course_code || `COURSE-${canvasId}`,
    name: course.name || `Canvas Course ${canvasId}`,
    term: course.term?.name ?? (course.enrollment_term_id ? `Term ${course.enrollment_term_id}` : null),
    workflowState: (course.workflow_state || "UNKNOWN").toUpperCase()
  };
}

function mapUser(user: CanvasUser, fallbackRole = "User") {
  const canvasId = String(user.id);
  const enrollment = user.enrollments?.[0];

  return {
    canvasId,
    name: user.name || user.sortable_name || `Canvas User ${canvasId}`,
    email: user.email || user.login_id || `canvas-user-${canvasId}@canvas.local`,
    role: enrollment?.role || enrollment?.type || fallbackRole,
    workflowState: (enrollment?.enrollment_state || "ACTIVE").toUpperCase()
  };
}

async function upsertRealCourses(connectionId: string, courses: CanvasCourse[]) {
  for (const course of courses) {
    const data = mapCourse(course);
    await prisma.course.upsert({
      where: { canvasConnectionId_canvasId: { canvasConnectionId: connectionId, canvasId: data.canvasId } },
      update: data,
      create: { canvasConnectionId: connectionId, ...data }
    });
  }

  return courses.length;
}

async function upsertRealUsers(connectionId: string, users: CanvasUser[]) {
  const uniqueUsers = new Map(users.map((user) => [String(user.id), user]));

  for (const user of Array.from(uniqueUsers.values())) {
    const data = mapUser(user);
    await prisma.user.upsert({
      where: { canvasConnectionId_canvasId: { canvasConnectionId: connectionId, canvasId: data.canvasId } },
      update: data,
      create: { canvasConnectionId: connectionId, ...data }
    });
  }

  return uniqueUsers.size;
}

async function upsertRealEnrollments(connectionId: string, enrollments: CanvasEnrollment[]) {
  let recordsSynced = 0;

  for (const enrollment of enrollments) {
    const course = await prisma.course.findUnique({
      where: {
        canvasConnectionId_canvasId: {
          canvasConnectionId: connectionId,
          canvasId: String(enrollment.course_id)
        }
      }
    });

    const userData = enrollment.user
      ? mapUser(enrollment.user, enrollment.role || enrollment.type || "User")
      : {
          canvasId: String(enrollment.user_id),
          name: `Canvas User ${enrollment.user_id}`,
          email: `canvas-user-${enrollment.user_id}@canvas.local`,
          role: enrollment.role || enrollment.type || "User",
          workflowState: (enrollment.enrollment_state || "ACTIVE").toUpperCase()
        };

    const user = await prisma.user.upsert({
      where: { canvasConnectionId_canvasId: { canvasConnectionId: connectionId, canvasId: userData.canvasId } },
      update: userData,
      create: { canvasConnectionId: connectionId, ...userData }
    });

    if (!course) {
      continue;
    }

    await prisma.enrollment.upsert({
      where: {
        canvasConnectionId_canvasId: {
          canvasConnectionId: connectionId,
          canvasId: String(enrollment.id)
        }
      },
      update: {
        courseId: course.id,
        userId: user.id,
        type: enrollment.role || enrollment.type || "Enrollment",
        state: (enrollment.enrollment_state || "ACTIVE").toUpperCase()
      },
      create: {
        canvasConnectionId: connectionId,
        canvasId: String(enrollment.id),
        courseId: course.id,
        userId: user.id,
        type: enrollment.role || enrollment.type || "Enrollment",
        state: (enrollment.enrollment_state || "ACTIVE").toUpperCase()
      }
    });

    recordsSynced += 1;
  }

  return recordsSynced;
}

async function fetchAllCourseUsers(client: CanvasApiClient, courses: CanvasCourse[]) {
  const users: CanvasUser[] = [];

  for (const course of courses) {
    users.push(...(await client.getCourseUsers(course.id)));
  }

  return users;
}

async function fetchAllCourseEnrollments(client: CanvasApiClient, courses: CanvasCourse[]) {
  const enrollments: CanvasEnrollment[] = [];

  for (const course of courses) {
    enrollments.push(...(await client.getCourseEnrollments(course.id)));
  }

  return enrollments;
}

export async function syncRealCourses() {
  return runRealLoggedSync("REAL_COURSE_SYNC", async (connectionId, client) => {
    const courses = await client.getCourses();
    const recordsSynced = await upsertRealCourses(connectionId, courses);

    return { recordsSynced, message: `Synced ${recordsSynced} Canvas API courses.` };
  });
}

export async function syncRealUsers() {
  return runRealLoggedSync("REAL_USER_SYNC", async (connectionId, client) => {
    const courses = await client.getCourses();
    await upsertRealCourses(connectionId, courses);
    const users = await fetchAllCourseUsers(client, courses);
    const recordsSynced = await upsertRealUsers(connectionId, users);

    return { recordsSynced, message: `Synced ${recordsSynced} Canvas API users.` };
  });
}

export async function syncRealEnrollments() {
  return runRealLoggedSync("REAL_ENROLLMENT_SYNC", async (connectionId, client) => {
    const courses = await client.getCourses();
    await upsertRealCourses(connectionId, courses);
    const enrollments = await fetchAllCourseEnrollments(client, courses);
    const recordsSynced = await upsertRealEnrollments(connectionId, enrollments);

    return { recordsSynced, message: `Synced ${recordsSynced} Canvas API enrollments.` };
  });
}

export async function syncRealFull() {
  return runRealLoggedSync("REAL_FULL_SYNC", async (connectionId, client) => {
    const courses = await client.getCourses();
    const courseCount = await upsertRealCourses(connectionId, courses);
    const users = await fetchAllCourseUsers(client, courses);
    const userCount = await upsertRealUsers(connectionId, users);
    const enrollments = await fetchAllCourseEnrollments(client, courses);
    const enrollmentCount = await upsertRealEnrollments(connectionId, enrollments);
    const recordsSynced = courseCount + userCount + enrollmentCount;

    return {
      recordsSynced,
      message: `Real Canvas API full sync completed: ${courseCount} courses, ${userCount} users, ${enrollmentCount} enrollments.`
    };
  });
}

