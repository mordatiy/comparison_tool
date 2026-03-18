import { auth } from "@/auth"
import { getWorkspacesForRole } from "@/db/queries/workspaces"
import WorkspacesViewer from "./_components/WorkspacesViewer"

export default async function WorkspacesPage() {
  const session = await auth()
  const role    = session!.user.role
  const data    = await getWorkspacesForRole(role)

  return <WorkspacesViewer role={role} data={data} />
}
