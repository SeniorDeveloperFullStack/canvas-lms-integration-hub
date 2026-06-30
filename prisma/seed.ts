import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const connection = await prisma.canvasConnection.upsert({
    where: { id: "seed-canvas-connection" },
    update: {
      baseUrl: "https://canvas.example.edu",
      status: "CONNECTED",
      accountId: "account-100",
      lastSyncedAt: new Date("2026-06-30T18:18:00.000Z")
    },
    create: {
      id: "seed-canvas-connection",
      name: "Example University Canvas",
      baseUrl: "https://canvas.example.edu",
      status: "CONNECTED",
      accountId: "account-100",
      lastSyncedAt: new Date("2026-06-30T18:18:00.000Z")
    }
  });

  const [biology, composition, statistics] = await Promise.all([
    prisma.course.upsert({
      where: {
        canvasConnectionId_canvasId: {
          canvasConnectionId: connection.id,
          canvasId: "course-201"
        }
      },
      update: {},
      create: {
        canvasConnectionId: connection.id,
        canvasId: "course-201",
        courseCode: "BIO-201",
        name: "Biology II",
        term: "Spring 2027",
        workflowState: "AVAILABLE"
      }
    }),
    prisma.course.upsert({
      where: {
        canvasConnectionId_canvasId: {
          canvasConnectionId: connection.id,
          canvasId: "course-110"
        }
      },
      update: {},
      create: {
        canvasConnectionId: connection.id,
        canvasId: "course-110",
        courseCode: "ENG-110",
        name: "Composition",
        term: "Spring 2027",
        workflowState: "AVAILABLE"
      }
    }),
    prisma.course.upsert({
      where: {
        canvasConnectionId_canvasId: {
          canvasConnectionId: connection.id,
          canvasId: "course-240"
        }
      },
      update: {},
      create: {
        canvasConnectionId: connection.id,
        canvasId: "course-240",
        courseCode: "MTH-240",
        name: "Applied Statistics",
        term: "Spring 2027",
        workflowState: "UNPUBLISHED"
      }
    })
  ]);

  const [avery, morgan, jordan] = await Promise.all([
    prisma.user.upsert({
      where: {
        canvasConnectionId_canvasId: {
          canvasConnectionId: connection.id,
          canvasId: "user-1001"
        }
      },
      update: {},
      create: {
        canvasConnectionId: connection.id,
        canvasId: "user-1001",
        name: "Avery Stone",
        email: "avery.stone@example.edu",
        role: "Student",
        workflowState: "ACTIVE"
      }
    }),
    prisma.user.upsert({
      where: {
        canvasConnectionId_canvasId: {
          canvasConnectionId: connection.id,
          canvasId: "user-1002"
        }
      },
      update: {},
      create: {
        canvasConnectionId: connection.id,
        canvasId: "user-1002",
        name: "Morgan Lee",
        email: "morgan.lee@example.edu",
        role: "Teacher",
        workflowState: "ACTIVE"
      }
    }),
    prisma.user.upsert({
      where: {
        canvasConnectionId_canvasId: {
          canvasConnectionId: connection.id,
          canvasId: "user-1003"
        }
      },
      update: {},
      create: {
        canvasConnectionId: connection.id,
        canvasId: "user-1003",
        name: "Jordan Patel",
        email: "jordan.patel@example.edu",
        role: "Student",
        workflowState: "ACTIVE"
      }
    })
  ]);

  await Promise.all([
    prisma.enrollment.upsert({
      where: {
        canvasConnectionId_canvasId: {
          canvasConnectionId: connection.id,
          canvasId: "enrollment-9001"
        }
      },
      update: {},
      create: {
        canvasConnectionId: connection.id,
        canvasId: "enrollment-9001",
        courseId: biology.id,
        userId: avery.id,
        type: "STUDENT",
        state: "ACTIVE"
      }
    }),
    prisma.enrollment.upsert({
      where: {
        canvasConnectionId_canvasId: {
          canvasConnectionId: connection.id,
          canvasId: "enrollment-9002"
        }
      },
      update: {},
      create: {
        canvasConnectionId: connection.id,
        canvasId: "enrollment-9002",
        courseId: biology.id,
        userId: morgan.id,
        type: "TEACHER",
        state: "ACTIVE"
      }
    }),
    prisma.enrollment.upsert({
      where: {
        canvasConnectionId_canvasId: {
          canvasConnectionId: connection.id,
          canvasId: "enrollment-9003"
        }
      },
      update: {},
      create: {
        canvasConnectionId: connection.id,
        canvasId: "enrollment-9003",
        courseId: statistics.id,
        userId: jordan.id,
        type: "STUDENT",
        state: "INVITED"
      }
    }),
    prisma.enrollment.upsert({
      where: {
        canvasConnectionId_canvasId: {
          canvasConnectionId: connection.id,
          canvasId: "enrollment-9004"
        }
      },
      update: {},
      create: {
        canvasConnectionId: connection.id,
        canvasId: "enrollment-9004",
        courseId: composition.id,
        userId: avery.id,
        type: "STUDENT",
        state: "ACTIVE"
      }
    })
  ]);

  const syncLogs = [
    {
      id: "seed-sync-log-connection-check",
      canvasConnectionId: connection.id,
      jobType: "CONNECTION_CHECK",
      status: "COMPLETED",
      message: "Canvas sandbox connection validated.",
      recordsSeen: 1,
      startedAt: new Date("2026-06-30T18:00:00.000Z"),
      finishedAt: new Date("2026-06-30T18:00:05.000Z")
    },
    {
      id: "seed-sync-log-course-sync",
      canvasConnectionId: connection.id,
      jobType: "COURSE_SYNC",
      status: "COMPLETED",
      message: "Seeded course records for local dashboard development.",
      recordsSeen: 3,
      startedAt: new Date("2026-06-30T18:10:00.000Z"),
      finishedAt: new Date("2026-06-30T18:10:12.000Z")
    },
    {
      id: "seed-sync-log-enrollment-sync",
      canvasConnectionId: connection.id,
      jobType: "ENROLLMENT_SYNC",
      status: "WARNING",
      message: "One invited enrollment remains pending confirmation.",
      recordsSeen: 4,
      startedAt: new Date("2026-06-30T18:15:00.000Z"),
      finishedAt: new Date("2026-06-30T18:15:21.000Z")
    }
  ];

  await Promise.all(
    syncLogs.map((log) =>
      prisma.syncLog.upsert({
        where: { id: log.id },
        update: log,
        create: log
      })
    )
  );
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


