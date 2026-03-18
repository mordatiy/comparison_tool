import type { WorkspaceRow } from "@/db/queries/workspaces"

type Props = {
  workspaces: WorkspaceRow[]
}

export default function WorkspacesTableViewer({ workspaces }: Props) {
  return (
    <table className="table">
      <thead>
        <tr>
          <th className="table-th">ID</th>
          <th className="table-th">Name</th>
        </tr>
      </thead>
      <tbody>
        {workspaces.map((ws) => (
          <tr key={ws.id} className="table-tr">
            <td className="table-td table-td--id">{ws.id}</td>
            <td className="table-td">{ws.name}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
