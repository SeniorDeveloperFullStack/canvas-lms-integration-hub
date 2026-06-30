export type SyncType = "COURSES" | "USERS" | "ENROLLMENTS" | "FULL";

export type SyncSource = "mock" | "real";

export type CanvasSyncEvent = {
  syncType: SyncType;
  source: SyncSource;
  requestedBy?: string;
  requestId?: string;
};

export type CanvasSyncResult = {
  success: boolean;
  syncType: SyncType;
  source: SyncSource;
  recordsSynced: number;
  message: string;
  startedAt: string;
  finishedAt: string;
};
