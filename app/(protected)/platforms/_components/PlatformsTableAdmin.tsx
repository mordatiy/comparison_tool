"use client"

import { useState, Fragment } from "react"
import Link from "next/link"
import { PlusIcon } from "@heroicons/react/20/solid"
import type { PlatformAdmin } from "@/db/queries/platforms"
import PlatformsFilter from "./PlatformsFilter"

type Props = {
  platforms: PlatformAdmin[]
}

const ALL_EVENT_TYPES = ["REG", "FTD", "DEP", "WDR", "BET", "WIN", "BON", "RAK"]

function truncate(str: string | null, max = 36): string {
  if (!str) return "—"
  return str.length > max ? str.slice(0, max) + "…" : str
}

function SyncBadge({ value }: { value: string }) {
  return (
    <span className={`sync-badge sync-badge--${value.toLowerCase()}`}>
      {value.toLowerCase()}
    </span>
  )
}

type Status = "active" | "inactive"

export default function PlatformsTableAdmin({ platforms }: Props) {
  const [selectedIds,       setSelectedIds]       = useState<number[]>([])
  const [selectedStatuses,  setSelectedStatuses]  = useState<Status[]>([])

  const visible = platforms.filter((p) => {
    if (selectedIds.length > 0 && !selectedIds.includes(p.id)) return false
    if (selectedStatuses.length > 0 && !selectedStatuses.includes(p.status as Status)) return false
    return true
  })

  return (
    <>
      <div className="page-filters">
        <PlatformsFilter
          platforms={platforms}
          selected={selectedIds}
          onChange={setSelectedIds}
          selectedStatuses={selectedStatuses}
          onStatusChange={setSelectedStatuses}
        />
        <Link href="/platform/new" className="btn btn-outline btn-sm btn-add">
          <PlusIcon className="w-4 h-4" />
          Add Platform
        </Link>
      </div>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th className="table-th table-th--sticky">
                <span className="th-platform">Platform</span>
                <span className="th-brand">Brand</span>
              </th>
              <th className="table-th">Scaleo</th>
              <th className="table-th">Status</th>
              <th className="table-th">Integration</th>
              <th className="table-th">REG-SYNC</th>
              <th className="table-th">TR-SYNC</th>
              <th className="table-th">ACT-SYNC</th>
              <th className="table-th">Scheduler</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((platform) => (
              <Fragment key={platform.id}>

                {/* Workspace group row */}
                <tr className="table-tr--group">
                  <td className="table-td--group table-td--sticky">
                    <span className="platform-id">#{platform.id}</span>
                    {" "}
                    <Link href={`/platform/${platform.id}`} className="platform-name platform-name--link">
                      {platform.name}
                    </Link>
                  </td>
                  <td className="table-td--group">
                    {platform.scaleoWorkspace
                      ? <span className="platform-meta">{platform.scaleoWorkspace}</span>
                      : <span className="table-td--muted">—</span>
                    }
                  </td>
                  <td className="table-td--group">
                    <span className={`status-badge status-badge--${platform.status}`}>
                      {platform.status}
                    </span>
                  </td>
                  <td className="table-td--group">
                    {platform.integrationType
                      ? <span className="integration-badge">{platform.integrationType.type}</span>
                      : <span className="table-td--muted">—</span>
                    }
                  </td>
                  <td className="table-td--group"><SyncBadge value={platform.regSync} /></td>
                  <td className="table-td--group"><SyncBadge value={platform.trSync} /></td>
                  <td className="table-td--group"><SyncBadge value={platform.actSync} /></td>
                  <td className="table-td--group">
                    <span className={`scheduler-badge ${platform.isSchedulerEnabled ? "scheduler-badge--on" : "scheduler-badge--off"}`}>
                      {platform.isSchedulerEnabled ? "on" : "off"}
                    </span>
                  </td>
                </tr>

                {/* Brand rows */}
                {platform.brands.map((brand) => (
                  <tr key={brand.id} className="table-tr">
                    <td className="table-td table-td--sticky">
                      <span className="brand-name">{brand.name}</span>
                      {/* <span className="brand-id">{brand.id}</span> */}
                    </td>
                    <td className="table-td table-td--mono">{brand.scaleoId ?? "—"}</td>
                    <td className="table-td" colSpan={2}>
                      <span className="table-td--mono">
                        {truncate(brand.clientApiKey, 20)}
                        {brand.clientAuth && (
                          <span className="table-td--muted"> · {truncate(brand.clientAuth, 16)}</span>
                        )}
                      </span>
                    </td>
                    <td className="table-td table-td--url">{truncate(brand.clientRegUrl)}</td>
                    <td className="table-td table-td--url">{truncate(brand.clientTrUrl)}</td>
                    <td className="table-td table-td--url">{truncate(brand.clientActUrl)}</td>
                    <td className="table-td">
                      <div className="event-types">
                        {ALL_EVENT_TYPES.map((type) => (
                          <span
                            key={type}
                            className={
                              brand.clientSupportedTypes.includes(type)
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
                ))}

              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
