import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/db/client"

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl
  const wsId     = searchParams.get("wsId")
  const from     = searchParams.get("from")
  const to       = searchParams.get("to")
  const metricKey = searchParams.get("metric") ?? "betCount"

  if (!wsId || !from || !to) {
    return NextResponse.json({ error: "Missing params" }, { status: 400 })
  }

  const brands = await prisma.brand.findMany({
    where: { workspaceId: Number(wsId) },
    select: { id: true },
  })
  const brandIds = brands.map((b) => b.id)

  const rows = await prisma.metricDay.findMany({
    where: {
      brandId: { in: brandIds },
      day: { gte: new Date(from), lte: new Date(to) },
    },
    select: {
      day:        true,
      source:     true,
      betCount:   true,
      winCount:   true,
      bonCount:   true,
    },
    orderBy: { day: "asc" },
  })

  // агрегируем по дате + source
  const map: Record<string, { client: number; scaleo: number }> = {}

  for (const row of rows) {
    const dateStr = row.day.toISOString().slice(0, 10)
    if (!map[dateStr]) map[dateStr] = { client: 0, scaleo: 0 }
    const val = row[metricKey as keyof typeof row] as number ?? 0
    if (row.source === "client") map[dateStr].client += val
    else if (row.source === "scaleo") map[dateStr].scaleo += val
  }

  const data = Object.entries(map)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, v]) => ({ date, client: v.client, scaleo: v.scaleo }))

  return NextResponse.json({ data })
}
