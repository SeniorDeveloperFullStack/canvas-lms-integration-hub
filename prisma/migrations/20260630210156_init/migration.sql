-- CreateTable
CREATE TABLE "CanvasConnection" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "baseUrl" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'DISCONNECTED',
    "accountId" TEXT,
    "lastSyncedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Course" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "canvasId" TEXT NOT NULL,
    "courseCode" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "term" TEXT,
    "workflowState" TEXT NOT NULL DEFAULT 'UNPUBLISHED',
    "canvasConnectionId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Course_canvasConnectionId_fkey" FOREIGN KEY ("canvasConnectionId") REFERENCES "CanvasConnection" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "canvasId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "workflowState" TEXT NOT NULL DEFAULT 'ACTIVE',
    "canvasConnectionId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "User_canvasConnectionId_fkey" FOREIGN KEY ("canvasConnectionId") REFERENCES "CanvasConnection" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Enrollment" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "canvasId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "state" TEXT NOT NULL DEFAULT 'ACTIVE',
    "canvasConnectionId" TEXT NOT NULL,
    "courseId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Enrollment_canvasConnectionId_fkey" FOREIGN KEY ("canvasConnectionId") REFERENCES "CanvasConnection" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Enrollment_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Enrollment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "SyncLog" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "jobType" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "recordsSeen" INTEGER NOT NULL DEFAULT 0,
    "canvasConnectionId" TEXT NOT NULL,
    "startedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finishedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "SyncLog_canvasConnectionId_fkey" FOREIGN KEY ("canvasConnectionId") REFERENCES "CanvasConnection" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "CanvasConnection_status_idx" ON "CanvasConnection"("status");

-- CreateIndex
CREATE INDEX "Course_courseCode_idx" ON "Course"("courseCode");

-- CreateIndex
CREATE INDEX "Course_workflowState_idx" ON "Course"("workflowState");

-- CreateIndex
CREATE UNIQUE INDEX "Course_canvasConnectionId_canvasId_key" ON "Course"("canvasConnectionId", "canvasId");

-- CreateIndex
CREATE INDEX "User_role_idx" ON "User"("role");

-- CreateIndex
CREATE INDEX "User_workflowState_idx" ON "User"("workflowState");

-- CreateIndex
CREATE UNIQUE INDEX "User_canvasConnectionId_canvasId_key" ON "User"("canvasConnectionId", "canvasId");

-- CreateIndex
CREATE UNIQUE INDEX "User_canvasConnectionId_email_key" ON "User"("canvasConnectionId", "email");

-- CreateIndex
CREATE INDEX "Enrollment_state_idx" ON "Enrollment"("state");

-- CreateIndex
CREATE INDEX "Enrollment_type_idx" ON "Enrollment"("type");

-- CreateIndex
CREATE UNIQUE INDEX "Enrollment_canvasConnectionId_canvasId_key" ON "Enrollment"("canvasConnectionId", "canvasId");

-- CreateIndex
CREATE UNIQUE INDEX "Enrollment_courseId_userId_type_key" ON "Enrollment"("courseId", "userId", "type");

-- CreateIndex
CREATE INDEX "SyncLog_jobType_idx" ON "SyncLog"("jobType");

-- CreateIndex
CREATE INDEX "SyncLog_status_idx" ON "SyncLog"("status");

-- CreateIndex
CREATE INDEX "SyncLog_startedAt_idx" ON "SyncLog"("startedAt");
