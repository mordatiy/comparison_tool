import { prisma } from "@/db/client"
import DashboardViewer from "./_components/DashboardViewer"

async function getWorkspaces() {
  return prisma.workspace.findMany({
    select: { id: true, name: true },
    orderBy: { id: "asc" },
  })
}

export default async function DashboardPage() {
  const workspaces = await getWorkspaces()
  const defaultWsId = workspaces.find((w) => w.name === "Spinfinite")?.id ?? null

  return (
    <>
      <h1 className="page-title">Dashboard</h1>
      <div className="page">
        <DashboardViewer
          workspaces={workspaces}
          defaultWsId={defaultWsId}
          defaultPeriod="14d"
          defaultMetric="betCount"
        />
      </div>
    </>
  )
}
