import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/db/client"

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl
  const wsId = searchParams.get("wsId")
  const from  = searchParams.get("from")
  const to    = searchParams.get("to")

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
      day:      true,
      source:   true,
      regCount: true,
      ftdCount: true,
    },
    orderBy: { day: "asc" },
  })

  // агрегируем по дате + source
  const map: Record<string, { regClient: number; regScaleo: number; ftdClient: number; ftdScaleo: number }> = {}

  for (const row of rows) {
    const dateStr = row.day.toISOString().slice(0, 10)
    if (!map[dateStr]) map[dateStr] = { regClient: 0, regScaleo: 0, ftdClient: 0, ftdScaleo: 0 }
    if (row.source === "client") {
      map[dateStr].regClient += row.regCount ?? 0
      map[dateStr].ftdClient += row.ftdCount ?? 0
    } else if (row.source === "scaleo") {
      map[dateStr].regScaleo += row.regCount ?? 0
      map[dateStr].ftdScaleo += row.ftdCount ?? 0
    }
  }

  const data = Object.entries(map)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, v]) => ({ date, ...v }))

  return NextResponse.json({ data })
}
