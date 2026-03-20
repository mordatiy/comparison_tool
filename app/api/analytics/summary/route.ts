export const runtime = "nodejs"

import { NextResponse } from "next/server"
import { getAnalyticsSummary } from "@/db/queries/analytics"

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)

    const wsIdRaw = searchParams.get("wsId") || ""
    const from    = searchParams.get("from")  || ""
    const to      = searchParams.get("to")    || ""

    const wsId = parseInt(wsIdRaw)
    if (!wsIdRaw || isNaN(wsId) || !from || !to) {
      return NextResponse.json({ error: "Missing or invalid wsId/from/to" }, { status: 400 })
    }

    // brandIds как CSV или повторяющиеся параметры
    const csv     = (searchParams.get("brandIds") || "").trim()
    const singles = searchParams.getAll("brandId")
    const brandIds = Array.from(
      new Set([...singles, ...(csv ? csv.split(",") : [])].map((s) => s.trim()).filter(Boolean))
    )

    const data = await getAnalyticsSummary({
      workspaceId: wsId,
      from,
      to,
      ...(brandIds.length ? { brandIds } : {}),
    })

    return NextResponse.json({ data, meta: { wsId, from, to } })
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Server error"
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
