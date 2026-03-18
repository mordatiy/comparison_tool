-- CreateEnum
CREATE TYPE "Role" AS ENUM ('superadmin', 'manager', 'viewer');

-- CreateEnum
CREATE TYPE "EventType" AS ENUM ('reg', 'ftd', 'dep', 'wdr', 'bet', 'win', 'bon', 'rak');

-- CreateEnum
CREATE TYPE "MetricSource" AS ENUM ('client', 'scaleo');

-- CreateEnum
CREATE TYPE "SyncPeriod" AS ENUM ('hourly', 'daily');

-- CreateEnum
CREATE TYPE "SyncStatus" AS ENUM ('success', 'warning', 'error');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT,
    "passwordHash" TEXT,
    "image" TEXT,
    "role" "Role" NOT NULL DEFAULT 'viewer',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Workspace" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "syncPeriod" "SyncPeriod" NOT NULL DEFAULT 'hourly',
    "isSchedulerEnabled" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Workspace_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Brand" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "workspaceId" TEXT NOT NULL,
    "clientSupportedTypes" "EventType"[],
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Brand_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MetricHour" (
    "id" TEXT NOT NULL,
    "brandId" TEXT NOT NULL,
    "hour" TIMESTAMP(3) NOT NULL,
    "source" "MetricSource" NOT NULL,
    "fetchedTypes" "EventType"[],
    "regCount" INTEGER NOT NULL DEFAULT 0,
    "ftdCount" INTEGER NOT NULL DEFAULT 0,
    "ftdQty" INTEGER NOT NULL DEFAULT 0,
    "ftdAmount" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "depCount" INTEGER NOT NULL DEFAULT 0,
    "depQty" INTEGER NOT NULL DEFAULT 0,
    "depAmount" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "wdrCount" INTEGER NOT NULL DEFAULT 0,
    "wdrQty" INTEGER NOT NULL DEFAULT 0,
    "wdrAmount" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "betCount" INTEGER NOT NULL DEFAULT 0,
    "betQty" INTEGER NOT NULL DEFAULT 0,
    "betAmount" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "winCount" INTEGER NOT NULL DEFAULT 0,
    "winQty" INTEGER NOT NULL DEFAULT 0,
    "winAmount" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "bonCount" INTEGER NOT NULL DEFAULT 0,
    "bonQty" INTEGER NOT NULL DEFAULT 0,
    "bonAmount" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "lastSyncAt" TIMESTAMP(3),
    "lastSyncStatus" "SyncStatus",
    "lastSyncInfo" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MetricHour_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MetricDay" (
    "id" TEXT NOT NULL,
    "brandId" TEXT NOT NULL,
    "day" TIMESTAMP(3) NOT NULL,
    "source" "MetricSource" NOT NULL,
    "fetchedTypes" "EventType"[],
    "regCount" INTEGER NOT NULL DEFAULT 0,
    "ftdCount" INTEGER NOT NULL DEFAULT 0,
    "ftdQty" INTEGER NOT NULL DEFAULT 0,
    "ftdAmount" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "depCount" INTEGER NOT NULL DEFAULT 0,
    "depQty" INTEGER NOT NULL DEFAULT 0,
    "depAmount" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "wdrCount" INTEGER NOT NULL DEFAULT 0,
    "wdrQty" INTEGER NOT NULL DEFAULT 0,
    "wdrAmount" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "betCount" INTEGER NOT NULL DEFAULT 0,
    "betQty" INTEGER NOT NULL DEFAULT 0,
    "betAmount" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "winCount" INTEGER NOT NULL DEFAULT 0,
    "winQty" INTEGER NOT NULL DEFAULT 0,
    "winAmount" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "bonCount" INTEGER NOT NULL DEFAULT 0,
    "bonQty" INTEGER NOT NULL DEFAULT 0,
    "bonAmount" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "rakCount" INTEGER NOT NULL DEFAULT 0,
    "rakQty" INTEGER NOT NULL DEFAULT 0,
    "rakAmount" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "lastSyncAt" TIMESTAMP(3),
    "lastSyncStatus" "SyncStatus",
    "lastSyncInfo" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MetricDay_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SyncLog" (
    "id" TEXT NOT NULL,
    "brandId" TEXT NOT NULL,
    "hour" TIMESTAMP(3) NOT NULL,
    "source" "MetricSource" NOT NULL,
    "eventType" "EventType",
    "status" TEXT NOT NULL,
    "message" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SyncLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "Brand_workspaceId_idx" ON "Brand"("workspaceId");

-- CreateIndex
CREATE INDEX "MetricHour_brandId_hour_source_idx" ON "MetricHour"("brandId", "hour", "source");

-- CreateIndex
CREATE UNIQUE INDEX "MetricHour_brandId_hour_source_key" ON "MetricHour"("brandId", "hour", "source");

-- CreateIndex
CREATE INDEX "MetricDay_brandId_day_source_idx" ON "MetricDay"("brandId", "day", "source");

-- CreateIndex
CREATE UNIQUE INDEX "MetricDay_brandId_day_source_key" ON "MetricDay"("brandId", "day", "source");

-- CreateIndex
CREATE INDEX "SyncLog_brandId_hour_source_idx" ON "SyncLog"("brandId", "hour", "source");

-- AddForeignKey
ALTER TABLE "Brand" ADD CONSTRAINT "Brand_workspaceId_fkey" FOREIGN KEY ("workspaceId") REFERENCES "Workspace"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MetricHour" ADD CONSTRAINT "MetricHour_brandId_fkey" FOREIGN KEY ("brandId") REFERENCES "Brand"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MetricDay" ADD CONSTRAINT "MetricDay_brandId_fkey" FOREIGN KEY ("brandId") REFERENCES "Brand"("id") ON DELETE CASCADE ON UPDATE CASCADE;
