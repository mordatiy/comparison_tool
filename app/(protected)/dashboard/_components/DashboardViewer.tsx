"use client"

import { useState, useMemo, useEffect } from "react"
import useSWR from "swr"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { ChevronDownIcon, CheckIcon } from "@heroicons/react/20/solid"
import { Area, AreaChart, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import RegFtdChart, { type RegFtdPoint } from "./RegFtdChart"
import s from "../dashboard.module.css"

// ── Types ─────────────────────────────────────────────────────────────────────

type WorkspaceOption = {
  id:   number
  name: string
}

type Props = {
  workspaces:    WorkspaceOption[]
  defaultWsId:   number | null
  defaultPeriod: string
  defaultMetric: string
}

type ChartPoint = { date: string; client: number; scaleo: number }

// ── Constants ─────────────────────────────────────────────────────────────────

const DATE_PRESETS = [
  { key: "7d",  days: 7,  label: "Last 7 days"  },
  { key: "14d", days: 14, label: "Last 14 days" },
  { key: "30d", days: 30, label: "Last 30 days" },
  { key: "60d", days: 60, label: "Last 60 days" },
  { key: "90d", days: 90, label: "Last 90 days" },
]

const METRICS = [
  { key: "betCount", label: "BET Count" },
  { key: "winCount", label: "WIN Count" },
  { key: "bonCount", label: "BON Count" },
]

const chartConfig: ChartConfig = {
  client: { label: "Client", color: "#0ea5e9" },
  scaleo: { label: "Scaleo", color: "#8b5cf6" },
}

const fetcher = (u: string) => fetch(u).then((r) => r.json())

// ── Main ──────────────────────────────────────────────────────────────────────

export default function DashboardViewer({ workspaces, defaultWsId, defaultPeriod, defaultMetric }: Props) {
  // ── Chart 1 state ──
  const [wsId,    setWsId]    = useState<number | null>(defaultWsId)
  const [period,  setPeriod]  = useState(defaultPeriod)
  const [metric,  setMetric]  = useState(defaultMetric)
  const [wsOpen,  setWsOpen]  = useState(false)

  // ── Chart 2 state (независимые фильтры) ──
  const [wsId2,   setWsId2]   = useState<number | null>(defaultWsId)
  const [period2, setPeriod2] = useState(defaultPeriod)
  const [wsOpen2, setWsOpen2] = useState(false)

  // ── Chart 1 derived ──
  const selectedWs    = workspaces.find((w) => w.id === wsId)
  const selectedLabel = METRICS.find((m) => m.key === metric)?.label ?? metric
  const periodLabel   = DATE_PRESETS.find((p) => p.key === period)?.label ?? period

  const dates = useMemo(() => {
    const days = DATE_PRESETS.find((p) => p.key === period)?.days ?? 30
    return Array.from({ length: days }, (_, i) => {
      const d = new Date()
      d.setUTCHours(0, 0, 0, 0)
      d.setUTCDate(d.getUTCDate() - (days - 1 - i))
      return d.toISOString().slice(0, 10)
    })
  }, [period])

  const from = dates[0]
  const to   = dates[dates.length - 1]

  // ── Chart 2 derived ──
  const selectedWs2   = workspaces.find((w) => w.id === wsId2)
  const periodLabel2  = DATE_PRESETS.find((p) => p.key === period2)?.label ?? period2

  const dates2 = useMemo(() => {
    const days = DATE_PRESETS.find((p) => p.key === period2)?.days ?? 30
    return Array.from({ length: days }, (_, i) => {
      const d = new Date()
      d.setUTCHours(0, 0, 0, 0)
      d.setUTCDate(d.getUTCDate() - (days - 1 - i))
      return d.toISOString().slice(0, 10)
    })
  }, [period2])

  const from2 = dates2[0]
  const to2   = dates2[dates2.length - 1]

  // ── SWR ──
  const swrKey = wsId
    ? `/api/dashboard/chart?wsId=${wsId}&from=${from}&to=${to}&metric=${metric}`
    : null

  const regFtdKey = wsId2
    ? `/api/dashboard/regftd?wsId=${wsId2}&from=${from2}&to=${to2}`
    : null

  const { data, isLoading } = useSWR(swrKey, fetcher, { revalidateOnFocus: false })
  const { data: regFtdRaw, isLoading: regFtdLoading } = useSWR(regFtdKey, fetcher, { revalidateOnFocus: false })

  // ── Chart data ──
  const chartData: ChartPoint[] = useMemo(() => {
    const raw: Record<string, { client: number; scaleo: number }> = {}
    for (const pt of data?.data ?? []) {
      raw[pt.date] = { client: pt.client, scaleo: pt.scaleo }
    }
    return dates.map((d) => ({
      date:   d,
      client: raw[d]?.client ?? 0,
      scaleo: raw[d]?.scaleo ?? 0,
    }))
  }, [data, dates])

  const regFtdData: RegFtdPoint[] = useMemo(() => {
    const raw: Record<string, { regClient: number; regScaleo: number; ftdClient: number; ftdScaleo: number }> = {}
    for (const pt of regFtdRaw?.data ?? []) {
      raw[pt.date] = { regClient: pt.regClient, regScaleo: pt.regScaleo, ftdClient: pt.ftdClient, ftdScaleo: pt.ftdScaleo }
    }
    return dates2.map((d) => ({
      date:      d,
      regClient: raw[d]?.regClient ?? 0,
      regScaleo: raw[d]?.regScaleo ?? 0,
      ftdClient: raw[d]?.ftdClient ?? 0,
      ftdScaleo: raw[d]?.ftdScaleo ?? 0,
    }))
  }, [regFtdRaw, dates2])

  return (
    <div className={s.root}>
      {/* ── Filters ── */}
      <div className="page-filters">
        <div className={s.filters}>

          {/* Platform */}
          <div className="filter-block">
            <span className="filter-label">Platform</span>
            <Popover open={wsOpen} onOpenChange={setWsOpen}>
              <PopoverTrigger asChild>
                <button className="filter-trigger">
                  <span className="filter-trigger-value">
                    {selectedWs?.name ?? "Select platform"}
                  </span>
                  <ChevronDownIcon className="filter-trigger-icon" />
                </button>
              </PopoverTrigger>
              <PopoverContent className="filter-popover" align="start">
                <Command>
                  <CommandInput placeholder="Search platform…" />
                  <CommandList>
                    <CommandEmpty>No platforms found.</CommandEmpty>
                    <CommandGroup>
                      {workspaces.map((w) => (
                        <CommandItem
                          key={w.id}
                          value={w.name}
                          onSelect={() => { setWsId(w.id); setWsOpen(false) }}
                        >
                          {w.name}
                          {w.id === wsId && <CheckIcon className="w-3.5 h-3.5 ml-auto" />}
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
          </div>

          {/* Period */}
          <div className="filter-block">
            <span className="filter-label">Period</span>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="filter-trigger" style={{ minWidth: 130 }}>
                  <span className="filter-trigger-value">{periodLabel}</span>
                  <ChevronDownIcon className="filter-trigger-icon" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                {DATE_PRESETS.map((p) => (
                  <DropdownMenuItem key={p.key} onClick={() => setPeriod(p.key)}>
                    <span style={{ width: 16, display: "inline-flex", flexShrink: 0 }}>
                      {p.key === period && <CheckIcon className="w-3.5 h-3.5" />}
                    </span>
                    {p.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Metric */}
          <div className="filter-block">
            <span className="filter-label">Metric</span>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="filter-trigger" style={{ minWidth: 130 }}>
                  <span className="filter-trigger-value">{selectedLabel}</span>
                  <ChevronDownIcon className="filter-trigger-icon" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                {METRICS.map((m) => (
                  <DropdownMenuItem key={m.key} onClick={() => setMetric(m.key)}>
                    <span style={{ width: 16, display: "inline-flex", flexShrink: 0 }}>
                      {m.key === metric && <CheckIcon className="w-3.5 h-3.5" />}
                    </span>
                    {m.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

        </div>
      </div>

      {/* ── Chart ── */}
      <div className={s.chartSection}>
        {!wsId ? (
          <div className={s.empty}>Select a platform to view chart</div>
        ) : isLoading ? (
          <div className={s.empty}>Loading…</div>
        ) : (
          <div className={s.chartWrap}>
            <div className={s.chartTitle}>
              {selectedWs?.name} — {selectedLabel}
            </div>
            <ChartContainer config={chartConfig} className={s.chart}>
              <AreaChart data={chartData} margin={{ top: 10, right: 24, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="gradClient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#0ea5e9" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="gradScaleo" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#8b5cf6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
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
                  width={48}
                />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Area
                  type="monotone"
                  dataKey="client"
                  stroke="#0ea5e9"
                  strokeWidth={2}
                  fill="url(#gradClient)"
                  dot={false}
                />
                <Area
                  type="monotone"
                  dataKey="scaleo"
                  stroke="#8b5cf6"
                  strokeWidth={2}
                  fill="url(#gradScaleo)"
                  dot={false}
                />
              </AreaChart>
            </ChartContainer>
          </div>
        )}
      </div>

      {/* ── Divider ── */}
      <hr style={{ margin: "16px 24px", border: "none", borderTop: "2px solid var(--color-border)" }} />

      {/* ── REG-FTD Filters ── */}
      <div className="page-filters">
        <div className={s.filters}>

          {/* Platform 2 */}
          <div className="filter-block">
            <span className="filter-label">Platform</span>
            <Popover open={wsOpen2} onOpenChange={setWsOpen2}>
              <PopoverTrigger asChild>
                <button className="filter-trigger">
                  <span className="filter-trigger-value">
                    {selectedWs2?.name ?? "Select platform"}
                  </span>
                  <ChevronDownIcon className="filter-trigger-icon" />
                </button>
              </PopoverTrigger>
              <PopoverContent className="filter-popover" align="start">
                <Command>
                  <CommandInput placeholder="Search platform…" />
                  <CommandList>
                    <CommandEmpty>No platforms found.</CommandEmpty>
                    <CommandGroup>
                      {workspaces.map((w) => (
                        <CommandItem
                          key={w.id}
                          value={w.name}
                          onSelect={() => { setWsId2(w.id); setWsOpen2(false) }}
                        >
                          {w.name}
                          {w.id === wsId2 && <CheckIcon className="w-3.5 h-3.5 ml-auto" />}
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
          </div>

          {/* Period 2 */}
          <div className="filter-block">
            <span className="filter-label">Period</span>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="filter-trigger" style={{ minWidth: 130 }}>
                  <span className="filter-trigger-value">{periodLabel2}</span>
                  <ChevronDownIcon className="filter-trigger-icon" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                {DATE_PRESETS.map((p) => (
                  <DropdownMenuItem key={p.key} onClick={() => setPeriod2(p.key)}>
                    <span style={{ width: 16, display: "inline-flex", flexShrink: 0 }}>
                      {p.key === period2 && <CheckIcon className="w-3.5 h-3.5" />}
                    </span>
                    {p.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

        </div>
      </div>

      {/* ── REG-FTD Bar Chart ── */}
      <div className={s.chartSection2}>
        {!wsId2 ? (
          <div className={s.empty}>Select a platform to view chart</div>
        ) : regFtdLoading ? (
          <div className={s.empty}>Loading…</div>
        ) : (
          <RegFtdChart data={regFtdData} wsName={selectedWs2?.name} />
        )}
      </div>
    </div>
  )
}
