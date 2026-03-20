import { prisma } from "@/db/client"
import type { SyncPeriod, WorkspaceStatus } from "@prisma/client"

// ── Types ───────────────────────────────────────────────────────

export type IntegrationTypeOption = { id: number; type: string }

export type BrandDetail = {
  id:                   string
  name:                 string
  scaleoId:             string | null
  clientApiKey:         string | null
  clientAuth:           string | null
  clientRegUrl:         string | null
  clientTrUrl:          string | null
  clientActUrl:         string | null
  clientSupportedTypes: string[]
  isSchedulerEnabled:   boolean
}

export type PlatformDetail = {
  id:                 number
  name:               string
  status:             WorkspaceStatus
  scaleoWorkspace:    string | null
  scaleoAuthToken:    string | null
  integrationTypeId:  number | null
  integrationType:    IntegrationTypeOption | null
  regSync:            SyncPeriod
  trSync:             SyncPeriod
  actSync:            SyncPeriod
  isSchedulerEnabled: boolean
  brands:             BrandDetail[]
}

export type WorkspaceNavItem = { id: number; name: string }

// ── Queries ─────────────────────────────────────────────────────

export async function getPlatformById(id: number): Promise<PlatformDetail | null> {
  return prisma.workspace.findUnique({
    where: { id },
    select: {
      id:                 true,
      name:               true,
      status:             true,
      scaleoWorkspace:    true,
      scaleoAuthToken:    true,
      integrationTypeId:  true,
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
          clientRegUrl:         true,
          clientTrUrl:          true,
          clientActUrl:         true,
          clientSupportedTypes: true,
          isSchedulerEnabled:   true,
        },
        orderBy: { id: "asc" },
      },
    },
  })
}

export async function getIntegrationTypes(): Promise<IntegrationTypeOption[]> {
  return prisma.integrationType.findMany({
    select:  { id: true, type: true },
    orderBy: { type: "asc" },
  })
}

export async function getAllWorkspacesNav(): Promise<WorkspaceNavItem[]> {
  return prisma.workspace.findMany({
    select:  { id: true, name: true },
    orderBy: { id: "asc" },
  })
}
