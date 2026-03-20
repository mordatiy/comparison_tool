import { prisma } from "@/db/client"
import AnalyticsViewer from "./_components/AnalyticsViewer"

async function getWorkspaces() {
  return prisma.workspace.findMany({
    select: {
      id:   true,
      name: true,
      brands: {
        select: { id: true, name: true },
        orderBy: { id: "asc" },
      },
    },
    orderBy: { id: "asc" },
  })
}

export default async function AnalyticsPage() {
  const workspaces = await getWorkspaces()
  const defaultWsId = workspaces.find((w) => w.name === "Spinfinite")?.id ?? null

  return (
    <>
      <h1 className="page-title">Analytics</h1>
      <div className="page">
        <AnalyticsViewer
          workspaces={workspaces}
          defaultWsId={defaultWsId}
          defaultPeriod="14d"
        />
      </div>
    </>
  )
}
