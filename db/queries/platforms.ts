import { prisma } from "@/db/client"
import type { Role, SyncPeriod, WorkspaceStatus } from "@prisma/client"

// ── Types ──────────────────────────────────────────────────────

export type PlatformBrandAdmin = {
  id:                   string
  name:                 string
  scaleoId:             string | null
  clientApiKey:         string | null
  clientAuth:           string | null
  clientActUrl:         string | null
  clientRegUrl:         string | null
  clientTrUrl:          string | null
  clientSupportedTypes: string[]
}

export type PlatformAdmin = {
  id:                 number
  name:               string
  scaleoWorkspace:    string | null
  scaleoAuthToken:    string | null
  status:             WorkspaceStatus
  integrationType:    { id: number; type: string } | null
  regSync:            SyncPeriod
  trSync:             SyncPeriod
  actSync:            SyncPeriod
  isSchedulerEnabled: boolean
  brands:             PlatformBrandAdmin[]
}

// ── Queries ────────────────────────────────────────────────────

/** admin: всё */
export async function getPlatformsForAdmin(): Promise<PlatformAdmin[]> {
  return prisma.workspace.findMany({
    select: {
      id:                 true,
      name:               true,
      scaleoWorkspace:    true,
      scaleoAuthToken:    true,
      status:             true,
      integrationType:    { select: { id: true, type: true } },
      regSync:            true,
      trSync:             true,
      actSync:            true,
      isSchedulerEnabled: true,
      brands: {
        select: {
          id:                   true,
          name:                 true,
          scaleoId:             true,
          clientApiKey:         true,
          clientAuth:           true,
          clientActUrl:         true,
          clientRegUrl:         true,
          clientTrUrl:          true,
          clientSupportedTypes: true,
        },
        orderBy: { id: "asc" },
      },
    },
    orderBy: { id: "asc" },
  })
}

// ── Entry point ────────────────────────────────────────────────

export async function getPlatformsForRole(role: Role) {
  // пока только admin — manager/viewer добавим позже
  return getPlatformsForAdmin()
}
