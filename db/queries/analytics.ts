import { prisma } from "@/db/client"
import { MetricSource } from "@prisma/client"

export type HourKey = `${string}|${string}`

export type Metrics = {
  regCount:  number
  ftdCount:  number; ftdQty:  number; ftdAmount:  number
  depCount:  number; depQty:  number; depAmount:  number
  wdrCount:  number; wdrQty:  number; wdrAmount:  number
  betCount:  number; betQty:  number; betAmount:  number
  winCount:  number; winQty:  number; winAmount:  number
  bonCount:  number; bonQty:  number; bonAmount:  number
}

export type SourcePair = { client: Metrics; scaleo: Metrics }

const emptyM = (): Metrics => ({
  regCount: 0,
  ftdCount: 0, ftdQty: 0, ftdAmount: 0,
  depCount: 0, depQty: 0, depAmount: 0,
  wdrCount: 0, wdrQty: 0, wdrAmount: 0,
  betCount: 0, betQty: 0, betAmount: 0,
  winCount: 0, winQty: 0, winAmount: 0,
  bonCount: 0, bonQty: 0, bonAmount: 0,
})

function addInto(dst: Metrics, src: Partial<Metrics>) {
  dst.regCount  += src.regCount  ?? 0
  dst.ftdCount  += src.ftdCount  ?? 0
  dst.ftdQty    += src.ftdQty    ?? 0
  dst.ftdAmount += Number(src.ftdAmount  ?? 0)
  dst.depCount  += src.depCount  ?? 0
  dst.depQty    += src.depQty    ?? 0
  dst.depAmount += Number(src.depAmount  ?? 0)
  dst.wdrCount  += src.wdrCount  ?? 0
  dst.wdrQty    += src.wdrQty    ?? 0
  dst.wdrAmount += Number(src.wdrAmount  ?? 0)
  dst.betCount  += src.betCount  ?? 0
  dst.betQty    += src.betQty    ?? 0
  dst.betAmount += Number(src.betAmount  ?? 0)
  dst.winCount  += src.winCount  ?? 0
  dst.winQty    += src.winQty    ?? 0
  dst.winAmount += Number(src.winAmount  ?? 0)
  dst.bonCount  += src.bonCount  ?? 0
  dst.bonQty    += src.bonQty    ?? 0
  dst.bonAmount += Number(src.bonAmount  ?? 0)
}

export async function getAnalyticsSummary(opts: {
  workspaceId: number
  from:        string   // YYYY-MM-DD
  to:          string   // YYYY-MM-DD
  brandIds?:   string[]
}) {
  const { workspaceId, from, to, brandIds } = opts

  let brandIdsFinal: string[] = []
  if (brandIds && brandIds.length) {
    brandIdsFinal = brandIds
  } else {
    const brands = await prisma.brand.findMany({
      where:  { workspaceId },
      select: { id: true },
    })
    brandIdsFinal = brands.map((b) => b.id)
  }

  if (!brandIdsFinal.length) {
    return {
      daily:  {} as Record<string, SourcePair>,
      hourly: {} as Record<HourKey, SourcePair>,
    }
  }

  const fromUtc = new Date(from + "T00:00:00.000Z")
  const toUtcEx = new Date(new Date(to + "T00:00:00.000Z").getTime() + 24 * 3_600_000)

  const rows = await prisma.metricHour.groupBy({
    by:    ["hour", "source"],
    where: { brandId: { in: brandIdsFinal }, hour: { gte: fromUtc, lt: toUtcEx } },
    _sum: {
      regCount: true,
      ftdCount: true, ftdQty: true, ftdAmount: true,
      depCount: true, depQty: true, depAmount: true,
      wdrCount: true, wdrQty: true, wdrAmount: true,
      betCount: true, betQty: true, betAmount: true,
      winCount: true, winQty: true, winAmount: true,
      bonCount: true, bonQty: true, bonAmount: true,
    },
    orderBy: [{ hour: "asc" }],
  })

  const hourly: Record<HourKey,  SourcePair> = {}
  const daily:  Record<string,   SourcePair> = {}

  for (const r of rows) {
    const date    = r.hour.toISOString().slice(0, 10)
    const hourStr = r.hour.toISOString().slice(11, 13) + ":00"
    const key     = `${date}|${hourStr}` as HourKey

    const pack: Partial<Metrics> = {
      regCount:  r._sum.regCount  ?? 0,
      ftdCount:  r._sum.ftdCount  ?? 0, ftdQty:  r._sum.ftdQty  ?? 0, ftdAmount:  Number(r._sum.ftdAmount  ?? 0),
      depCount:  r._sum.depCount  ?? 0, depQty:  r._sum.depQty  ?? 0, depAmount:  Number(r._sum.depAmount  ?? 0),
      wdrCount:  r._sum.wdrCount  ?? 0, wdrQty:  r._sum.wdrQty  ?? 0, wdrAmount:  Number(r._sum.wdrAmount  ?? 0),
      betCount:  r._sum.betCount  ?? 0, betQty:  r._sum.betQty  ?? 0, betAmount:  Number(r._sum.betAmount  ?? 0),
      winCount:  r._sum.winCount  ?? 0, winQty:  r._sum.winQty  ?? 0, winAmount:  Number(r._sum.winAmount  ?? 0),
      bonCount:  r._sum.bonCount  ?? 0, bonQty:  r._sum.bonQty  ?? 0, bonAmount:  Number(r._sum.bonAmount  ?? 0),
    }

    if (!hourly[key])  hourly[key]  = { client: emptyM(), scaleo: emptyM() }
    if (!daily[date])  daily[date]  = { client: emptyM(), scaleo: emptyM() }

    const side = r.source === MetricSource.client ? "client" : "scaleo"
    addInto(hourly[key][side], pack)
    addInto(daily[date][side], pack)
  }

  return { daily, hourly }
}
