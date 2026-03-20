-- AlterTable: drop syncPeriod, add new columns (enum values from migration 1 are now committed)
ALTER TABLE "Workspace" DROP COLUMN "syncPeriod",
ADD COLUMN     "actSync" "SyncPeriod" NOT NULL DEFAULT 'off',
ADD COLUMN     "integrationTypeId" INTEGER,
ADD COLUMN     "regSync" "SyncPeriod" NOT NULL DEFAULT 'off',
ADD COLUMN     "status" "WorkspaceStatus" NOT NULL DEFAULT 'active',
ADD COLUMN     "trSync" "SyncPeriod" NOT NULL DEFAULT 'off';

-- CreateTable
CREATE TABLE "IntegrationType" (
    "id" SERIAL NOT NULL,
    "type" TEXT NOT NULL,
    "fields" JSONB,

    CONSTRAINT "IntegrationType_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "IntegrationType_type_key" ON "IntegrationType"("type");

-- AddForeignKey
ALTER TABLE "Workspace" ADD CONSTRAINT "Workspace_integrationTypeId_fkey" FOREIGN KEY ("integrationTypeId") REFERENCES "IntegrationType"("id") ON DELETE SET NULL ON UPDATE CASCADE;
