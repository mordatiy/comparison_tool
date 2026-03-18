import type { Role } from "@prisma/client"
import type { WorkspaceRow, WorkspaceWithBrands } from "@/db/queries/workspaces"
import WorkspacesTableViewer  from "./WorkspacesTableViewer"
import WorkspacesTableManager from "./WorkspacesTableManager"
import WorkspacesTableAdmin   from "./WorkspacesTableAdmin"

type Props = {
  role: Role
  data: WorkspaceRow[] | WorkspaceWithBrands[]
}

export default function WorkspacesViewer({ role, data }: Props) {
  return (
    <div className="page">
      <h1 className="page-title">Workspaces</h1>

      <div className="table-wrap">
        {role === "viewer" && (
          <WorkspacesTableViewer workspaces={data as WorkspaceRow[]} />
        )}
        {role === "manager" && (
          <WorkspacesTableManager workspaces={data as WorkspaceWithBrands[]} />
        )}
        {role === "superadmin" && (
          <WorkspacesTableAdmin workspaces={data as WorkspaceWithBrands[]} />
        )}
      </div>
    </div>
  )
}
