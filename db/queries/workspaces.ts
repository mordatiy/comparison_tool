import { prisma } from "@/db/client"
import type { Role } from "@prisma/client"

// ── Types ──────────────────────────────────────────────────────

export type WorkspaceRow = {
  id:   number
  name: string
}

export type WorkspaceWithBrands = WorkspaceRow & {
  brands: BrandRow[]
}

export type BrandRow = {
  id:   string
  name: string
  clientSupportedTypes?: string[]
}

// ── Queries ────────────────────────────────────────────────────

/** viewer: только воркспейсы */
async function getWorkspacesOnly(): Promise<WorkspaceRow[]> {
  return prisma.workspace.findMany({
    select: { id: true, name: true },
    orderBy: { id: "asc" },
  })
}

/** manager: воркспейсы + бренды (id, name) */
async function getWorkspacesWithBrandsBasic(): Promise<WorkspaceWithBrands[]> {
  const rows = await prisma.workspace.findMany({
    select: {
      id:   true,
      name: true,
      brands: {
        select:  { id: true, name: true },
        orderBy: { id: "asc" },
      },
    },
    orderBy: { id: "asc" },
  })
  return rows
}

/** admin: воркспейсы + бренды + clientSupportedTypes */
async function getWorkspacesWithBrandsFull(): Promise<WorkspaceWithBrands[]> {
  const rows = await prisma.workspace.findMany({
    select: {
      id:   true,
      name: true,
      brands: {
        select:  { id: true, name: true, clientSupportedTypes: true },
        orderBy: { id: "asc" },
      },
    },
    orderBy: { id: "asc" },
  })
  return rows
}

// ── Entry point ────────────────────────────────────────────────

export async function getWorkspacesForRole(
  role: Role
): Promise<WorkspaceRow[] | WorkspaceWithBrands[]> {
  if (role === "viewer")     return getWorkspacesOnly()
  if (role === "manager")    return getWorkspacesWithBrandsBasic()
  if (role === "superadmin") return getWorkspacesWithBrandsFull()
  return getWorkspacesOnly()
}
