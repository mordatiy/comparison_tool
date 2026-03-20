import { prisma } from "@/db/client"
import ApiTester from "./_components/ApiTester"

async function getWorkspaces() {
  return prisma.workspace.findMany({
    select: {
      id:               true,
      name:             true,
      scaleoWorkspace:  true,
      scaleoAuthToken:  true,
    },
    orderBy: { id: "asc" },
  })
}

export default async function ApiSettingsPage() {
  const workspaces = await getWorkspaces()

  return (
    <>
      <h1 className="page-title">Scaleo Public API</h1>
      <div className="page">
        <ApiTester workspaces={workspaces} />
      </div>
    </>
  )
}
