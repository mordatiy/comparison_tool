/*
  Warnings:

  - You are about to drop the column `isActive` on the `Brand` table. All the data in the column will be lost.
  - You are about to alter the column `ftdAmount` on the `MetricDay` table. The data in that column could be lost. The data in that column will be cast from `DoublePrecision` to `Decimal(20,6)`.
  - You are about to alter the column `depAmount` on the `MetricDay` table. The data in that column could be lost. The data in that column will be cast from `DoublePrecision` to `Decimal(20,6)`.
  - You are about to alter the column `wdrAmount` on the `MetricDay` table. The data in that column could be lost. The data in that column will be cast from `DoublePrecision` to `Decimal(20,6)`.
  - You are about to alter the column `betAmount` on the `MetricDay` table. The data in that column could be lost. The data in that column will be cast from `DoublePrecision` to `Decimal(20,6)`.
  - You are about to alter the column `winAmount` on the `MetricDay` table. The data in that column could be lost. The data in that column will be cast from `DoublePrecision` to `Decimal(20,6)`.
  - You are about to alter the column `bonAmount` on the `MetricDay` table. The data in that column could be lost. The data in that column will be cast from `DoublePrecision` to `Decimal(20,6)`.
  - You are about to alter the column `rakAmount` on the `MetricDay` table. The data in that column could be lost. The data in that column will be cast from `DoublePrecision` to `Decimal(20,6)`.
  - You are about to alter the column `ftdAmount` on the `MetricHour` table. The data in that column could be lost. The data in that column will be cast from `DoublePrecision` to `Decimal(20,6)`.
  - You are about to alter the column `depAmount` on the `MetricHour` table. The data in that column could be lost. The data in that column will be cast from `DoublePrecision` to `Decimal(20,6)`.
  - You are about to alter the column `wdrAmount` on the `MetricHour` table. The data in that column could be lost. The data in that column will be cast from `DoublePrecision` to `Decimal(20,6)`.
  - You are about to alter the column `betAmount` on the `MetricHour` table. The data in that column could be lost. The data in that column will be cast from `DoublePrecision` to `Decimal(20,6)`.
  - You are about to alter the column `winAmount` on the `MetricHour` table. The data in that column could be lost. The data in that column will be cast from `DoublePrecision` to `Decimal(20,6)`.
  - You are about to alter the column `bonAmount` on the `MetricHour` table. The data in that column could be lost. The data in that column will be cast from `DoublePrecision` to `Decimal(20,6)`.
  - The primary key for the `Workspace` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The `id` column on the `Workspace` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - Changed the type of `workspaceId` on the `Brand` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- CreateEnum
CREATE TYPE "EventGroup" AS ENUM ('Regs', 'Trans', 'Act');

-- DropForeignKey
ALTER TABLE "Brand" DROP CONSTRAINT "Brand_workspaceId_fkey";

-- AlterTable
ALTER TABLE "Brand" DROP COLUMN "isActive",
ADD COLUMN     "isSchedulerEnabled" BOOLEAN NOT NULL DEFAULT true,
DROP COLUMN "workspaceId",
ADD COLUMN     "workspaceId" INTEGER NOT NULL,
ALTER COLUMN "clientSupportedTypes" SET DEFAULT ARRAY[]::"EventType"[];

-- AlterTable
ALTER TABLE "MetricDay" ALTER COLUMN "day" SET DATA TYPE DATE,
ALTER COLUMN "fetchedTypes" SET DEFAULT ARRAY[]::"EventType"[],
ALTER COLUMN "ftdAmount" SET DATA TYPE DECIMAL(20,6),
ALTER COLUMN "depAmount" SET DATA TYPE DECIMAL(20,6),
ALTER COLUMN "wdrAmount" SET DATA TYPE DECIMAL(20,6),
ALTER COLUMN "betAmount" SET DATA TYPE DECIMAL(20,6),
ALTER COLUMN "winAmount" SET DATA TYPE DECIMAL(20,6),
ALTER COLUMN "bonAmount" SET DATA TYPE DECIMAL(20,6),
ALTER COLUMN "rakAmount" SET DATA TYPE DECIMAL(20,6);

-- AlterTable
ALTER TABLE "MetricHour" ADD COLUMN     "rakAmount" DECIMAL(20,6) NOT NULL DEFAULT 0,
ADD COLUMN     "rakCount" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "rakQty" INTEGER NOT NULL DEFAULT 0,
ALTER COLUMN "fetchedTypes" SET DEFAULT ARRAY[]::"EventType"[],
ALTER COLUMN "ftdAmount" SET DATA TYPE DECIMAL(20,6),
ALTER COLUMN "depAmount" SET DATA TYPE DECIMAL(20,6),
ALTER COLUMN "wdrAmount" SET DATA TYPE DECIMAL(20,6),
ALTER COLUMN "betAmount" SET DATA TYPE DECIMAL(20,6),
ALTER COLUMN "winAmount" SET DATA TYPE DECIMAL(20,6),
ALTER COLUMN "bonAmount" SET DATA TYPE DECIMAL(20,6);

-- AlterTable
ALTER TABLE "Workspace" DROP CONSTRAINT "Workspace_pkey",
DROP COLUMN "id",
ADD COLUMN     "id" SERIAL NOT NULL,
ALTER COLUMN "isSchedulerEnabled" SET DEFAULT true,
ADD CONSTRAINT "Workspace_pkey" PRIMARY KEY ("id");

-- CreateTable
CREATE TABLE "Metric" (
    "id" TEXT NOT NULL,
    "brandId" TEXT NOT NULL,
    "period" TIMESTAMP(3) NOT NULL,
    "eventGroup" "EventGroup" NOT NULL,
    "source" "MetricSource" NOT NULL,
    "count" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Metric_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Metric_brandId_eventGroup_period_idx" ON "Metric"("brandId", "eventGroup", "period");

-- CreateIndex
CREATE INDEX "Metric_period_idx" ON "Metric"("period");

-- CreateIndex
CREATE INDEX "Metric_brandId_period_idx" ON "Metric"("brandId", "period");

-- CreateIndex
CREATE INDEX "Brand_workspaceId_idx" ON "Brand"("workspaceId");

-- AddForeignKey
ALTER TABLE "Brand" ADD CONSTRAINT "Brand_workspaceId_fkey" FOREIGN KEY ("workspaceId") REFERENCES "Workspace"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Metric" ADD CONSTRAINT "Metric_brandId_fkey" FOREIGN KEY ("brandId") REFERENCES "Brand"("id") ON DELETE CASCADE ON UPDATE CASCADE;
