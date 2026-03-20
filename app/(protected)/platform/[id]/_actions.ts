"use server"

import { revalidatePath } from "next/cache"
import { auth } from "@/auth"
import { prisma } from "@/db/client"
import type { SyncPeriod, WorkspaceStatus } from "@prisma/client"

async function requireAdmin() {
  const session = await auth()
  if (!session || session.user.role !== "superadmin") throw new Error("Forbidden")
}

// ── Workspace ────────────────────────────────────────────────────

export async function updateWorkspace(id: number, data: {
  name:               string
  status:             WorkspaceStatus
  scaleoWorkspace:    string
  scaleoAuthToken:    string
  integrationTypeId:  number | null
  isSchedulerEnabled: boolean
}) {
  await requireAdmin()
  await prisma.workspace.update({
    where: { id },
    data: {
      name:               data.name,
      status:             data.status,
      scaleoWorkspace:    data.scaleoWorkspace  || null,
      scaleoAuthToken:    data.scaleoAuthToken  || null,
      integrationTypeId:  data.integrationTypeId,
      isSchedulerEnabled: data.isSchedulerEnabled,
    },
  })
  revalidatePath(`/platform/${id}`)
  revalidatePath("/platforms")
}

export async function updateWorkspaceName(id: number, name: string) {
  await requireAdmin()
  if (!name.trim()) throw new Error("Name is required")
  await prisma.workspace.update({ where: { id }, data: { name: name.trim() } })
  revalidatePath(`/platform/${id}`)
  revalidatePath("/platforms")
}

// ── Brand ────────────────────────────────────────────────────────

export async function updateBrand(brandId: string, workspaceId: number, data: {
  name:          string
  scaleoId:      string
  clientApiKey:  string
  clientAuth:    string
  clientRegUrl:  string
  clientTrUrl:   string
  clientActUrl:  string
  regSync:       SyncPeriod
  trSync:        SyncPeriod
  actSync:       SyncPeriod
}) {
  await requireAdmin()

  await Promise.all([
    prisma.brand.update({
      where: { id: brandId },
      data: {
        name:         data.name,
        scaleoId:     data.scaleoId    || null,
        clientApiKey: data.clientApiKey || null,
        clientAuth:   data.clientAuth   || null,
        clientRegUrl: data.clientRegUrl || null,
        clientTrUrl:  data.clientTrUrl  || null,
        clientActUrl: data.clientActUrl || null,
      },
    }),
    prisma.workspace.update({
      where: { id: workspaceId },
      data: {
        regSync: data.regSync,
        trSync:  data.trSync,
        actSync: data.actSync,
      },
    }),
  ])

  revalidatePath(`/platform/${workspaceId}`)
}

export async function updateBrandName(brandId: string, workspaceId: number, name: string) {
  await requireAdmin()
  if (!name.trim()) throw new Error("Name is required")
  await prisma.brand.update({ where: { id: brandId }, data: { name: name.trim() } })
  revalidatePath(`/platform/${workspaceId}`)
}

export async function createBrand(workspaceId: number) {
  await requireAdmin()

  // Найти следующий порядковый номер бренда
  const existing = await prisma.brand.findMany({
    where: { workspaceId },
    select: { id: true },
  })
  const numbers = existing.map((b) => {
    const parts = b.id.split("-")
    return parseInt(parts[parts.length - 1]) || 0
  })
  const nextN = numbers.length > 0 ? Math.max(...numbers) + 1 : 1
  const newId = `${workspaceId}-${nextN}`

  await prisma.brand.create({
    data: {
      id:          newId,
      name:        "New Brand",
      workspaceId,
    },
  })

  revalidatePath(`/platform/${workspaceId}`)
}
