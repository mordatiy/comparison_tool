-- CreateEnum
CREATE TYPE "WorkspaceStatus" AS ENUM ('active', 'inactive');

-- AlterEnum: add 'off' value to SyncPeriod
-- This runs in its own transaction and commits before migration 2 uses the new value
ALTER TYPE "SyncPeriod" ADD VALUE 'off';
