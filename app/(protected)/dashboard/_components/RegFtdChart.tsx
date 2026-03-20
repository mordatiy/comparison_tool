"use client"

import {
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Legend,
  ResponsiveContainer,
} from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"

// ── Types ──────────────────────────────────────────────────────────────────────

export type RegFtdPoint = {
  date:      string
  regClient: number
  regScaleo: number
  ftdClient: number
  ftdScaleo: number
}

type Props = {
  data:      RegFtdPoint[]
  wsName?:   string
}

// ── Config ─────────────────────────────────────────────────────────────────────

const chartConfig: ChartConfig = {
  regClient: { label: "REG Client", color: "#22c55e" },
  regScaleo: { label: "REG Scaleo", color: "#86efac" },
  ftdClient: { label: "FTD Client", color: "#f59e0b" },
  ftdScaleo: { label: "FTD Scaleo", color: "#fcd34d" },
}

// ── Component ──────────────────────────────────────────────────────────────────

export default function RegFtdChart({ data, wsName }: Props) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ fontSize: 14, fontWeight: 600, color: "var(--color-text)" }}>
        {wsName ? `${wsName} — REG / FTD` : "REG / FTD"}
      </div>
      <ChartContainer config={chartConfig} style={{ width: "100%", height: 280 }}>
        <BarChart data={data} margin={{ top: 4, right: 24, left: 0, bottom: 0 }} barCategoryGap="30%">
          <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 11, fill: "var(--color-text-muted)" }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => v.slice(5)}
          />
          <YAxis
            tick={{ fontSize: 11, fill: "var(--color-text-muted)" }}
            tickLine={false}
            axisLine={false}
            width={40}
          />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Bar dataKey="regClient" name="REG Client" fill="#22c55e" radius={[3, 3, 0, 0]} />
          <Bar dataKey="regScaleo" name="REG Scaleo" fill="#86efac" radius={[3, 3, 0, 0]} />
          <Bar dataKey="ftdClient" name="FTD Client" fill="#f59e0b" radius={[3, 3, 0, 0]} />
          <Bar dataKey="ftdScaleo" name="FTD Scaleo" fill="#fcd34d" radius={[3, 3, 0, 0]} />
        </BarChart>
      </ChartContainer>
    </div>
  )
}
