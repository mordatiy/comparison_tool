import type { WorkspaceWithBrands } from "@/db/queries/workspaces"

type Props = {
  workspaces: WorkspaceWithBrands[]
}

export default function WorkspacesTableManager({ workspaces }: Props) {
  return (
    <table className="table">
      <thead>
        <tr>
          <th className="table-th">ID</th>
          <th className="table-th">Workspace</th>
          <th className="table-th">Brand ID</th>
          <th className="table-th">Brand</th>
        </tr>
      </thead>
      <tbody>
        {workspaces.map((ws) =>
          ws.brands.length === 0 ? (
            // Воркспейс без брендов
            <tr key={ws.id} className="table-tr">
              <td className="table-td table-td--id">{ws.id}</td>
              <td className="table-td">{ws.name}</td>
              <td className="table-td table-td--muted" colSpan={2}>нет брендов</td>
            </tr>
          ) : (
            ws.brands.map((brand, i) => (
              <tr key={brand.id} className="table-tr">
                {/* ID и название воркспейса — только в первой строке */}
                {i === 0 ? (
                  <>
                    <td className="table-td table-td--id" rowSpan={ws.brands.length}>{ws.id}</td>
                    <td className="table-td" rowSpan={ws.brands.length}>{ws.name}</td>
                  </>
                ) : null}
                <td className="table-td table-td--id">{brand.id}</td>
                <td className="table-td">{brand.name}</td>
              </tr>
            ))
          )
        )}
      </tbody>
    </table>
  )
}
