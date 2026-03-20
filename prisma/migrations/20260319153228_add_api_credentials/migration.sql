-- AlterTable
ALTER TABLE "Brand" ADD COLUMN     "clientActUrl" TEXT,
ADD COLUMN     "clientApiKey" TEXT,
ADD COLUMN     "clientAuth" TEXT,
ADD COLUMN     "clientRegUrl" TEXT,
ADD COLUMN     "clientTrUrl" TEXT,
ADD COLUMN     "scaleoId" TEXT;

-- AlterTable
ALTER TABLE "Workspace" ADD COLUMN     "scaleoAuthToken" TEXT,
ADD COLUMN     "scaleoWorkspace" TEXT;
