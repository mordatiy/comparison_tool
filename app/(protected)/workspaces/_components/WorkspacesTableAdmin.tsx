import type { WorkspaceWithBrands } from "@/db/queries/workspaces"

type Props = {
  workspaces: WorkspaceWithBrands[]
}

const EVENT_TYPES = ["reg", "ftd", "dep", "wdr", "bet", "win", "bon", "rak"]

export default function WorkspacesTableAdmin({ workspaces }: Props) {
  return (
    <table className="table">
      <thead>
        <tr>
          <th className="table-th">ID</th>
          <th className="table-th">Workspace</th>
          <th className="table-th">Brand ID</th>
          <th className="table-th">Brand</th>
          <th className="table-th">Supported Types</th>
        </tr>
      </thead>
      <tbody>
        {workspaces.map((ws) =>
          ws.brands.length === 0 ? (
            <tr key={ws.id} className="table-tr">
              <td className="table-td table-td--id">{ws.id}</td>
              <td className="table-td">{ws.name}</td>
              <td className="table-td table-td--muted" colSpan={3}>нет брендов</td>
            </tr>
          ) : (
            ws.brands.map((brand, i) => (
              <tr key={brand.id} className="table-tr">
                {i === 0 ? (
                  <>
                    <td className="table-td table-td--id" rowSpan={ws.brands.length}>{ws.id}</td>
                    <td className="table-td" rowSpan={ws.brands.length}>{ws.name}</td>
                  </>
                ) : null}
                <td className="table-td table-td--id">{brand.id}</td>
                <td className="table-td">{brand.name}</td>
                <td className="table-td">
                  <div className="event-types">
                    {EVENT_TYPES.map((type) => (
                      <span
                        key={type}
                        className={brand.clientSupportedTypes?.includes(type)
                          ? "event-type event-type--on"
                          : "event-type event-type--off"
                        }
                      >
                        {type}
                      </span>
                    ))}
                  </div>
                </td>
              </tr>
            ))
          )
        )}
      </tbody>
    </table>
  )
}
