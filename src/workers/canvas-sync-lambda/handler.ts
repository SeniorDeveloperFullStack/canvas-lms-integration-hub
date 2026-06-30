import { syncRealCourses, syncRealEnrollments, syncRealFull, syncRealUsers } from "@/lib/canvas/sync";
import { prisma } from "@/lib/prisma";
import { syncCourses, syncEnrollments, syncFull, syncUsers } from "@/lib/sync/canvas-sync";
import type { CanvasSyncEvent, CanvasSyncResult, SyncSource, SyncType } from "./types";

const syncTypes: SyncType[] = ["COURSES", "USERS", "ENROLLMENTS", "FULL"];
const syncSources: SyncSource[] = ["mock", "real"];

type ServiceResult = {
  status: string;
  recordsSynced: number;
  message: string;
};

function validateEvent(event: CanvasSyncEvent) {
  if (!syncTypes.includes(event.syncType)) {
    throw new Error(`Invalid syncType "${event.syncType}". Expected COURSES, USERS, ENROLLMENTS, or FULL.`);
  }

  if (!syncSources.includes(event.source)) {
    throw new Error(`Invalid source "${event.source}". Expected mock or real.`);
  }
}

async function getWorkerConnection(source: SyncSource) {
  const baseUrl = source === "real" ? process.env.CANVAS_BASE_URL?.trim() : "mock://canvas-lms";

  return prisma.canvasConnection.upsert({
    where: { id: "lambda-canvas-sync-worker" },
    update: {
      name: "Canvas Sync Lambda Worker",
      baseUrl: baseUrl || "Canvas credentials not configured",
      status: "CONNECTED"
    },
    create: {
      id: "lambda-canvas-sync-worker",
      name: "Canvas Sync Lambda Worker",
      baseUrl: baseUrl || "Canvas credentials not configured",
      status: "CONNECTED"
    }
  });
}

function runSyncService(syncType: SyncType, source: SyncSource): Promise<ServiceResult> {
  if (source === "real") {
    switch (syncType) {
      case "COURSES":
        return syncRealCourses();
      case "USERS":
        return syncRealUsers();
      case "ENROLLMENTS":
        return syncRealEnrollments();
      case "FULL":
        return syncRealFull();
    }
  }

  switch (syncType) {
    case "COURSES":
      return syncCourses();
    case "USERS":
      return syncUsers();
    case "ENROLLMENTS":
      return syncEnrollments();
    case "FULL":
      return syncFull();
  }
}

export async function handler(event: CanvasSyncEvent): Promise<CanvasSyncResult> {
  validateEvent(event);

  const startedAt = new Date();
  const connection = await getWorkerConnection(event.source);
  const syncLog = await prisma.syncLog.create({
    data: {
      jobType: `LAMBDA_${event.source.toUpperCase()}_${event.syncType}_SYNC`,
      status: "RUNNING",
      message: `Lambda worker started ${event.source} ${event.syncType.toLowerCase()} sync.`,
      recordsSynced: 0,
      startedAt,
      canvasConnectionId: connection.id
    }
  });

  try {
    const result = await runSyncService(event.syncType, event.source);
    const success = result.status !== "FAILED";
    const finishedAt = new Date();
    const message = success ? result.message : result.message || "Canvas sync worker failed.";

    await prisma.syncLog.update({
      where: { id: syncLog.id },
      data: {
        status: success ? "COMPLETED" : "FAILED",
        message,
        recordsSynced: result.recordsSynced,
        finishedAt
      }
    });

    return {
      success,
      syncType: event.syncType,
      source: event.source,
      recordsSynced: result.recordsSynced,
      message,
      startedAt: startedAt.toISOString(),
      finishedAt: finishedAt.toISOString()
    };
  } catch (error) {
    const finishedAt = new Date();
    const message = error instanceof Error ? error.message : "Canvas sync worker failed.";

    await prisma.syncLog.update({
      where: { id: syncLog.id },
      data: {
        status: "FAILED",
        message,
        finishedAt
      }
    });

    return {
      success: false,
      syncType: event.syncType,
      source: event.source,
      recordsSynced: 0,
      message,
      startedAt: startedAt.toISOString(),
      finishedAt: finishedAt.toISOString()
    };
  }
}
